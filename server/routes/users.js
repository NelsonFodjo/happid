const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const supabase = require('../services/supabase');

// Sync Auth0 user to our database on first sign-in
router.post('/sync', requireAuth, async (req, res) => {
  try {
    const auth0Id = req.auth.payload.sub;
    const { name, email, picture } = req.body;

    const { data: existing } = await supabase
      .from('users')
      .select('*')
      .eq('auth0_id', auth0Id)
      .single();

    if (existing) return res.json(existing);

    const { data, error } = await supabase
      .from('users')
      .insert({ auth0_id: auth0Id, name, email, profile_photo: picture })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const auth0Id = req.auth.payload.sub;
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('auth0_id', auth0Id)
      .single();

    if (error) return res.status(404).json({ error: 'User not found' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/me', requireAuth, async (req, res) => {
  try {
    const auth0Id = req.auth.payload.sub;
    const { birthday, wishlist, profile_photo } = req.body;

    const { data, error } = await supabase
      .from('users')
      .update({ birthday, wishlist, profile_photo })
      .eq('auth0_id', auth0Id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/me', requireAuth, async (req, res) => {
  try {
    const auth0Id = req.auth.payload.sub;

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('auth0_id', auth0Id)
      .single();

    if (!user) return res.status(404).json({ error: 'User not found' });

    await supabase.from('calendar_sync_settings').delete().eq('user_id', user.id);
    await supabase.from('community_members').delete().eq('user_id', user.id);
    await supabase.from('users').delete().eq('id', user.id);

    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
