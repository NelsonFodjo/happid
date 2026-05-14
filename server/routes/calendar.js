const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const supabase = require('../services/supabase');
const { addBirthdayEvent, removeBirthdayEvent } = require('../services/googleCalendar');

async function getUserId(auth0Id) {
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('auth0_id', auth0Id)
    .single();
  return data?.id;
}

// Get all calendar sync settings for the current user
router.get('/settings', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);
    if (!userId) return res.status(404).json({ error: 'User not found' });

    const { data, error } = await supabase
      .from('calendar_sync_settings')
      .select('*, communities(name)')
      .eq('user_id', userId);

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle Google Calendar sync for a community
router.put('/settings/:communityId', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);
    if (!userId) return res.status(404).json({ error: 'User not found' });

    const { sync_enabled, google_access_token } = req.body;

    const { data, error } = await supabase
      .from('calendar_sync_settings')
      .upsert({
        user_id: userId,
        community_id: req.params.communityId,
        sync_enabled: Boolean(sync_enabled),
      }, { onConflict: 'user_id,community_id' })
      .select()
      .single();

    if (error) throw error;

    // If enabling and a Google access token is provided, push all approved birthdays
    if (sync_enabled && google_access_token) {
      const { data: members } = await supabase
        .from('community_members')
        .select('id, users(name, birthday, wishlist), guest_name, guest_birthday, guest_wishlist')
        .eq('community_id', req.params.communityId)
        .eq('status', 'approved');

      for (const m of members || []) {
        const name = m.users?.name || m.guest_name;
        const birthday = m.users?.birthday || m.guest_birthday;
        const wishlist = m.users?.wishlist || m.guest_wishlist;
        if (name && birthday) {
          addBirthdayEvent(google_access_token, { id: m.id, name, birthday, wishlist })
            .catch(err => console.error('GCal sync error:', err.message));
        }
      }
    }

    // If disabling and a Google access token is provided, remove all synced events
    if (!sync_enabled && google_access_token) {
      const { data: members } = await supabase
        .from('community_members')
        .select('id')
        .eq('community_id', req.params.communityId)
        .eq('status', 'approved');

      for (const m of members || []) {
        removeBirthdayEvent(google_access_token, m.id)
          .catch(err => console.error('GCal remove error:', err.message));
      }
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
