import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Alert, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, CircularProgress, LinearProgress,
} from '@mui/material';
import { Add, Grade } from '@mui/icons-material';

const getGrade = (score, total) => {
  const pct = (score / total) * 100;
  if (pct >= 90) return { label: 'A+', color: 'success' };
  if (pct >= 80) return { label: 'A', color: 'success' };
  if (pct >= 70) return { label: 'B', color: 'primary' };
  if (pct >= 60) return { label: 'C', color: 'warning' };
  if (pct >= 50) return { label: 'D', color: 'warning' };
  return { label: 'F', color: 'error' };
};

export default function Marks() {
  const { user } = useAuth();
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ student: '', subject: '', score: '', total: '', term: '', date: '' });

  const load = async () => {
    try {
      const [mRes, sRes] = await Promise.allSettled([api.get('/marks'), api.get('/students')]);
      if (mRes.status === 'fulfilled') setMarks(mRes.value.data);
      if (sRes.status === 'fulfilled') setStudents(sRes.value.data);
    } catch (err) {
      setError('Unable to load marks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async () => {
    setSaving(true); setError(''); setSuccess('');
    try {
      await api.post('/marks', form);
      setSuccess('Marks added successfully');
      setOpen(false);
      setForm({ student: '', subject: '', score: '', total: '', term: '', date: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add marks');
    } finally {
      setSaving(false);
    }
  };

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" color="primary">Marks</Typography>
          <Typography variant="body2" color="text.secondary">{marks.length} records</Typography>
        </Box>
        {isTeacher && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>Add Marks</Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'primary.main' }}>
            <TableRow>
              {['Student', 'Subject', 'Score', 'Progress', 'Term', 'Grade', 'Date'].map(h => (
                <TableCell key={h} sx={{ color: 'white', fontWeight: 700 }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4 }}><CircularProgress /></TableCell></TableRow>
            ) : marks.length === 0 ? (
              <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                <Grade sx={{ fontSize: 40, display: 'block', mx: 'auto', mb: 1, opacity: 0.3 }} />
                No marks found
              </TableCell></TableRow>
            ) : marks.map((m) => {
              const grade = getGrade(m.score, m.total);
              return (
                <TableRow key={m._id} hover>
                  <TableCell>{m.student?.rollNumber || '–'}</TableCell>
                  <TableCell><Typography fontWeight={500}>{m.subject}</Typography></TableCell>
                  <TableCell>{m.score}/{m.total}</TableCell>
                  <TableCell sx={{ minWidth: 100 }}>
                    <LinearProgress variant="determinate" value={(m.score / m.total) * 100} color={grade.color} sx={{ borderRadius: 2, height: 6 }} />
                  </TableCell>
                  <TableCell>{m.term || '–'}</TableCell>
                  <TableCell><Chip label={grade.label} color={grade.color} size="small" /></TableCell>
                  <TableCell>{new Date(m.date).toLocaleDateString()}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Marks</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Student</InputLabel>
              <Select value={form.student} label="Student" onChange={(e) => setForm({ ...form, student: e.target.value })}>
                <MenuItem value="">Select student</MenuItem>
                {students.map((s) => <MenuItem key={s._id} value={s._id}>{s.user?.name || s.rollNumber}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Subject" fullWidth value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField label="Score" type="number" fullWidth value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} />
              <TextField label="Total" type="number" fullWidth value={form.total} onChange={(e) => setForm({ ...form, total: e.target.value })} />
            </Box>
            <TextField label="Term" fullWidth value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} />
            <TextField label="Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save Marks'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
