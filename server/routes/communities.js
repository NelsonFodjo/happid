const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const { requireAuth } = require('../middleware/auth');
const supabase = require('../services/supabase');

async function getUserId(auth0Id) {
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('auth0_id', auth0Id)
    .single();
  return data?.id;
}

// Get all communities the current user belongs to
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);
    if (!userId) return res.status(404).json({ error: 'User not found' });

    const { data: memberships, error } = await supabase
      .from('community_members')
      .select('community_id, communities(*)')
      .eq('user_id', userId)
      .eq('status', 'approved');

    if (error) throw error;

    const communityIds = memberships.map(m => m.community_id);
    if (communityIds.length === 0) return res.json([]);

    const { data: memberCounts } = await supabase
      .from('community_members')
      .select('community_id')
      .in('community_id', communityIds)
      .eq('status', 'approved');

    const countMap = {};
    memberCounts?.forEach(c => {
      countMap[c.community_id] = (countMap[c.community_id] || 0) + 1;
    });

    const result = memberships.map(m => ({
      ...m.communities,
      role: m.communities.admin_user_id === userId ? 'admin' : 'member',
      memberCount: countMap[m.community_id] || 0,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: get community info by invite code (for the join form)
router.get('/invite/:inviteCode', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('communities')
      .select('id, name, description')
      .eq('invite_link', req.params.inviteCode)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Community not found' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a single community with all members
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);
    if (!userId) return res.status(404).json({ error: 'User not found' });

    const { data: membership } = await supabase
      .from('community_members')
      .select('status')
      .eq('community_id', req.params.id)
      .eq('user_id', userId)
      .single();

    if (!membership || membership.status !== 'approved') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { data, error } = await supabase
      .from('communities')
      .select(`
        *,
        community_members (
          id, status, joined_at,
          users (id, name, email, profile_photo, birthday, wishlist),
          guest_name, guest_birthday, guest_photo, guest_wishlist, guest_email
        )
      `)
      .eq('id', req.params.id)
      .single();

    if (error) throw error;
    res.json({ ...data, currentUserId: userId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new community
router.post('/', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);
    if (!userId) return res.status(404).json({ error: 'User not found' });

    const { name, description } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Community name is required' });

    const inviteCode = uuidv4();

    const { data: community, error } = await supabase
      .from('communities')
      .insert({ name: name.trim(), description: description?.trim(), admin_user_id: userId, invite_link: inviteCode })
      .select()
      .single();

    if (error) throw error;

    await supabase.from('community_members').insert({
      community_id: community.id,
      user_id: userId,
      status: 'approved',
    });

    await supabase.from('calendar_sync_settings').insert({
      user_id: userId,
      community_id: community.id,
      sync_enabled: false,
    });

    const inviteLink = `${process.env.CLIENT_URL}/join/${inviteCode}`;
    const qrCode = await QRCode.toDataURL(inviteLink);

    res.status(201).json({ ...community, qrCode, inviteLink });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a community (admin only)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);
    if (!userId) return res.status(404).json({ error: 'User not found' });

    const { data: community } = await supabase
      .from('communities')
      .select('admin_user_id')
      .eq('id', req.params.id)
      .single();

    if (!community) return res.status(404).json({ error: 'Community not found' });
    if (community.admin_user_id !== userId) {
      return res.status(403).json({ error: 'Only the admin can delete this community' });
    }

    await supabase.from('calendar_sync_settings').delete().eq('community_id', req.params.id);
    await supabase.from('community_members').delete().eq('community_id', req.params.id);
    await supabase.from('communities').delete().eq('id', req.params.id);

    res.json({ message: 'Community deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
