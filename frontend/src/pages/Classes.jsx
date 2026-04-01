import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Alert, Grid, Card, CardContent, CardHeader,
  Chip, CircularProgress, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Divider,
} from '@mui/material';
import { Add, Class, Schedule } from '@mui/icons-material';

export default function Classes() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', section: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/classes');
      setClasses(data);
    } catch (err) {
      setError('Unable to load classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setSaving(true);
    try {
      await api.post('/classes', form);
      setOpen(false);
      setForm({ name: '', section: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create class');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" color="primary">Classes</Typography>
          <Typography variant="body2" color="text.secondary">{classes.length} classes</Typography>
        </Box>
        {user?.role === 'admin' && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>New Class</Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}><CircularProgress /></Box>
      ) : classes.length === 0 ? (
        <Card><CardContent sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>No classes found</CardContent></Card>
      ) : (
        <Grid container spacing={2.5}>
          {classes.map((c) => (
            <Grid item xs={12} sm={6} md={4} key={c._id}>
              <Card>
                <CardHeader
                  avatar={<Box sx={{ bgcolor: 'primary.main', borderRadius: 1.5, p: 1, display: 'flex' }}><Class sx={{ color: 'white', fontSize: 20 }} /></Box>}
                  title={<Typography fontWeight={700}>{c.name} {c.section && `— ${c.section}`}</Typography>}
                  subheader={c.teacher ? `Teacher ID: ${c.teacher}` : 'No teacher assigned'}
                />
                <CardContent>
                  {c.timetable?.length > 0 && (
                    <>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                        <Schedule fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight={600} color="text.secondary">Timetable</Typography>
                      </Box>
                      {c.timetable.map((t, i) => (
                        <Box key={i} sx={{ display: 'flex', gap: 1, mb: 0.5 }}>
                          <Chip label={t.day} size="small" />
                          <Typography variant="body2">{t.period} — {t.subject}</Typography>
                        </Box>
                      ))}
                    </>
                  )}
                  {c.assignments?.length > 0 && (
                    <Box sx={{ mt: 1.5 }}>
                      <Typography variant="body2" fontWeight={600} color="text.secondary">Assignments</Typography>
                      {c.assignments.map((a, i) => (
                        <Typography key={i} variant="body2">• {a.title}</Typography>
                      ))}
                    </Box>
                  )}
                  {c.exams?.length > 0 && (
                    <Box sx={{ mt: 1.5 }}>
                      <Typography variant="body2" fontWeight={600} color="text.secondary">Exams</Typography>
                      {c.exams.map((e, i) => (
                        <Typography key={i} variant="body2">• {e.name} — {e.date ? new Date(e.date).toLocaleDateString() : '–'}</Typography>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Create New Class</DialogTitle>
        <DialogContent>
          <TextField label="Class Name" fullWidth sx={{ mt: 1, mb: 2 }} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="Section" fullWidth value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving || !form.name}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
