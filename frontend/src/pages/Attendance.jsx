import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Alert, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, CircularProgress,
} from '@mui/material';
import { Add, EventNote } from '@mui/icons-material';

const statusColor = { present: 'success', absent: 'error', late: 'warning', excused: 'info' };

export default function Attendance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ student: '', date: '', status: 'present', remarks: '' });

  const loadAll = async () => {
    try {
      const [attRes, stuRes] = await Promise.allSettled([
        api.get('/attendance'),
        api.get('/students'),
      ]);
      if (attRes.status === 'fulfilled') setRecords(attRes.value.data);
      if (stuRes.status === 'fulfilled') setStudents(stuRes.value.data);
    } catch (err) {
      setError('Unable to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const handleSubmit = async () => {
    setSaving(true); setError(''); setSuccess('');
    try {
      await api.post('/attendance', form);
      setSuccess('Attendance recorded successfully');
      setOpen(false);
      setForm({ student: '', date: '', status: 'present', remarks: '' });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to record attendance');
    } finally {
      setSaving(false);
    }
  };

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" color="primary">Attendance</Typography>
          <Typography variant="body2" color="text.secondary">{records.length} records</Typography>
        </Box>
        {isTeacher && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>Mark Attendance</Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'primary.main' }}>
            <TableRow>
              {['Date', 'Student', 'Status', 'Remarks'].map(h => (
                <TableCell key={h} sx={{ color: 'white', fontWeight: 700 }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} align="center" sx={{ py: 4 }}><CircularProgress /></TableCell></TableRow>
            ) : records.length === 0 ? (
              <TableRow><TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                <EventNote sx={{ fontSize: 40, display: 'block', mx: 'auto', mb: 1, opacity: 0.3 }} />
                No attendance records
              </TableCell></TableRow>
            ) : records.map((r) => (
              <TableRow key={r._id} hover>
                <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                <TableCell>{r.student?.rollNumber || r.student?.name || '–'}</TableCell>
                <TableCell>
                  <Chip label={r.status} color={statusColor[r.status] || 'default'} size="small" sx={{ textTransform: 'capitalize' }} />
                </TableCell>
                <TableCell>{r.remarks || '–'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Mark Attendance</DialogTitle>
        <DialogContent>
          <TextField
            label="Date" type="date" fullWidth sx={{ mt: 1, mb: 2 }}
            InputLabelProps={{ shrink: true }} value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })} required
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Student</InputLabel>
            <Select value={form.student} label="Student" onChange={(e) => setForm({ ...form, student: e.target.value })} required>
              <MenuItem value="">Select student</MenuItem>
              {students.map((s) => (
                <MenuItem key={s._id} value={s._id}>{s.user?.name || s.rollNumber}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select value={form.status} label="Status" onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <MenuItem value="present">Present</MenuItem>
              <MenuItem value="absent">Absent</MenuItem>
              <MenuItem value="late">Late</MenuItem>
              <MenuItem value="excused">Excused</MenuItem>
            </Select>
          </FormControl>
          <TextField label="Remarks" fullWidth value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving || !form.student || !form.date}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
