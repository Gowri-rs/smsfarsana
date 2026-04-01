import { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Card, CardContent, Avatar, Grid,
  TextField, Button, Alert, Divider, Chip, CircularProgress,
} from '@mui/material';
import { Edit, Save, Cancel, AdminPanelSettings, Lock } from '@mui/icons-material';

export default function AdminProfile() {
  const { user, login } = useAuth();
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({ name: '', email: '' });
  const [pwForm, setPwForm] = useState({ password: '', confirmPassword: '' });

  useEffect(() => {
    if (user) setForm({ name: user.name || '', email: user.email || '' });
  }, [user]);

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const handleSave = async () => {
    setSaving(true); setError(''); setSuccess('');
    try {
      const { data } = await api.put('/auth/profile', form);
      login(data); // update AuthContext with new name/email/token
      setSuccess('Profile updated successfully');
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async () => {
    if (pwForm.password !== pwForm.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (pwForm.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setSaving(true); setError(''); setSuccess('');
    try {
      await api.put('/auth/profile', { password: pwForm.password });
      setSuccess('Password changed successfully');
      setChangingPassword(false);
      setPwForm({ password: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally { setSaving(false); }
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" color="primary">Admin Profile</Typography>
        <Typography variant="body2" color="text.secondary">Manage your account details</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Grid container spacing={3}>
        {/* Left — Avatar card */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Avatar sx={{ width: 90, height: 90, bgcolor: 'error.main', fontSize: 36, mx: 'auto', mb: 2 }}>
                {user?.name?.[0]?.toUpperCase()}
              </Avatar>
              <Typography variant="h6" fontWeight={700}>{user?.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{user?.email}</Typography>
              <Chip icon={<AdminPanelSettings />} label="Administrator" color="error" size="small" />
            </CardContent>
          </Card>
        </Grid>

        {/* Right — Edit form */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>Account Details</Typography>
                {!editing ? (
                  <Button startIcon={<Edit />} variant="outlined" size="small" onClick={() => setEditing(true)}>
                    Edit
                  </Button>
                ) : (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button startIcon={<Cancel />} size="small" onClick={() => { setEditing(false); setForm({ name: user.name, email: user.email }); }}>
                      Cancel
                    </Button>
                    <Button startIcon={<Save />} variant="contained" size="small" onClick={handleSave} disabled={saving}>
                      {saving ? <CircularProgress size={16} color="inherit" /> : 'Save'}
                    </Button>
                  </Box>
                )}
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Full Name" fullWidth value={form.name}
                    onChange={set('name')} disabled={!editing}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email" type="email" fullWidth value={form.email}
                    onChange={set('email')} disabled={!editing}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Role" fullWidth value="Administrator" disabled />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Lock color="action" fontSize="small" />
                  <Typography variant="h6" fontWeight={600}>Change Password</Typography>
                </Box>
                {!changingPassword ? (
                  <Button variant="outlined" size="small" onClick={() => setChangingPassword(true)}>Change</Button>
                ) : (
                  <Button size="small" startIcon={<Cancel />} onClick={() => { setChangingPassword(false); setPwForm({ password: '', confirmPassword: '' }); }}>
                    Cancel
                  </Button>
                )}
              </Box>

              {!changingPassword ? (
                <Typography variant="body2" color="text.secondary">
                  Click "Change" to update your password.
                </Typography>
              ) : (
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="New Password" type="password" fullWidth
                      value={pwForm.password}
                      onChange={(e) => setPwForm({ ...pwForm, password: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Confirm Password" type="password" fullWidth
                      value={pwForm.confirmPassword}
                      onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button variant="contained" onClick={handlePasswordChange} disabled={saving || !pwForm.password}>
                      {saving ? <CircularProgress size={18} color="inherit" /> : 'Update Password'}
                    </Button>
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}