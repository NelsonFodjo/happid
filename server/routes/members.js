const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const supabase = require('../services/supabase');
const { sendPendingApprovalNotification } = require('../services/sendgrid');

async function getUserId(auth0Id) {
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('auth0_id', auth0Id)
    .single();
  return data?.id;
}

async function assertAdmin(communityId, userId) {
  const { data } = await supabase
    .from('communities')
    .select('admin_user_id')
    .eq('id', communityId)
    .single();
  if (!data || data.admin_user_id !== userId) {
    throw Object.assign(new Error('Only the admin can perform this action'), { status: 403 });
  }
}

// Public: submit the join form (no auth required)
router.post('/join/:inviteCode', async (req, res) => {
  try {
    const { name, birthday, profile_photo, wishlist, email } = req.body;
    if (!name?.trim() || !birthday) {
      return res.status(400).json({ error: 'Name and birthday are required' });
    }

    const { data: community, error: communityError } = await supabase
      .from('communities')
      .select('id, name, admin_user_id')
      .eq('invite_link', req.params.inviteCode)
      .single();

    if (communityError || !community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const { data: member, error } = await supabase
      .from('community_members')
      .insert({
        community_id: community.id,
        status: 'pending',
        guest_name: name.trim(),
        guest_birthday: birthday,
        guest_photo: profile_photo || null,
        guest_wishlist: wishlist?.trim() || null,
        guest_email: email?.trim() || null,
      })
      .select()
      .single();

    if (error) throw error;

    // Notify the admin
    const { data: admin } = await supabase
      .from('users')
      .select('email')
      .eq('id', community.admin_user_id)
      .single();

    if (admin?.email) {
      sendPendingApprovalNotification({
        to: admin.email,
        communityName: community.name,
        memberName: name.trim(),
      }).catch(err => console.error('SendGrid error:', err.message));
    }

    res.status(201).json({
      message: 'Application submitted successfully. Awaiting admin approval.',
      memberId: member.id,
    });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Approve a pending member (admin only)
router.put('/:memberId/approve', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);

    const { data: member } = await supabase
      .from('community_members')
      .select('community_id')
      .eq('id', req.params.memberId)
      .single();

    if (!member) return res.status(404).json({ error: 'Member not found' });
    await assertAdmin(member.community_id, userId);

    const { data, error } = await supabase
      .from('community_members')
      .update({ status: 'approved' })
      .eq('id', req.params.memberId)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Reject a pending member (admin only)
router.put('/:memberId/reject', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);

    const { data: member } = await supabase
      .from('community_members')
      .select('community_id')
      .eq('id', req.params.memberId)
      .single();

    if (!member) return res.status(404).json({ error: 'Member not found' });
    await assertAdmin(member.community_id, userId);

    const { data, error } = await supabase
      .from('community_members')
      .update({ status: 'rejected' })
      .eq('id', req.params.memberId)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Remove a member from a community (admin only)
router.delete('/:memberId', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);

    const { data: member } = await supabase
      .from('community_members')
      .select('community_id, user_id')
      .eq('id', req.params.memberId)
      .single();

    if (!member) return res.status(404).json({ error: 'Member not found' });
    await assertAdmin(member.community_id, userId);

    if (member.user_id) {
      await supabase
        .from('calendar_sync_settings')
        .delete()
        .eq('user_id', member.user_id)
        .eq('community_id', member.community_id);
    }

    await supabase.from('community_members').delete().eq('id', req.params.memberId);
    res.json({ message: 'Member removed successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Leave a community (member)
router.delete('/leave/:communityId', requireAuth, async (req, res) => {
  try {
    const userId = await getUserId(req.auth.payload.sub);

    await supabase
      .from('calendar_sync_settings')
      .delete()
      .eq('user_id', userId)
      .eq('community_id', req.params.communityId);

    await supabase
      .from('community_members')
      .delete()
      .eq('user_id', userId)
      .eq('community_id', req.params.communityId);

    res.json({ message: 'Left community successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
