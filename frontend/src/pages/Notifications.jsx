import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Alert, Card, CardContent, Chip, CircularProgress,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  FormControl, InputLabel, Select, MenuItem,
} from '@mui/material';
import { Add, Notifications as NotifIcon, NotificationsNone } from '@mui/icons-material';

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', role: 'all' });

  const load = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch (err) {
      setError('Unable to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setSaving(true);
    try {
      await api.post('/notifications', form);
      setOpen(false);
      setForm({ title: '', message: '', role: 'all' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create notification');
    } finally {
      setSaving(false);
    }
  };

  const canCreate = user?.role === 'admin' || user?.role === 'teacher';
  const roleColors = { admin: 'error', teacher: 'primary', student: 'success', parent: 'warning', all: 'default' };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" color="primary">Notifications</Typography>
          <Typography variant="body2" color="text.secondary">{notifications.length} notifications</Typography>
        </Box>
        {canCreate && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>New Notification</Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}><CircularProgress /></Box>
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <NotificationsNone sx={{ fontSize: 52, color: 'action.disabled', mb: 1 }} />
            <Typography color="text.secondary">No notifications</Typography>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {notifications.map((n) => (
            <Card key={n._id} sx={{ borderLeft: 4, borderColor: 'primary.main' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <NotifIcon color="primary" fontSize="small" />
                    <Typography fontWeight={700}>{n.title}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Chip label={n.role} size="small" color={roleColors[n.role] || 'default'} />
                    <Typography variant="caption" color="text.secondary">{new Date(n.createdAt).toLocaleString()}</Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">{n.message}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Notification</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
            <TextField label="Title" fullWidth value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <TextField label="Message" fullWidth multiline rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <FormControl fullWidth>
              <InputLabel>Target Audience</InputLabel>
              <Select value={form.role} label="Target Audience" onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <MenuItem value="all">Everyone</MenuItem>
                <MenuItem value="student">Students</MenuItem>
                <MenuItem value="teacher">Teachers</MenuItem>
                <MenuItem value="parent">Parents</MenuItem>
                <MenuItem value="admin">Admins</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving || !form.title || !form.message}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Publish'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
