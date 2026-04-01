import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Button, Alert, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Grid, FormControl, InputLabel, Select,
  MenuItem, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, IconButton, Chip, Tooltip, Divider, CircularProgress,
  InputAdornment,
} from '@mui/material';
import { Add, Visibility, Search, Person } from '@mui/icons-material';

const EMPTY = {
  name: '', email: '', password: '', rollNumber: '', class: '', section: '',
  course: '', phone: '', dateOfBirth: '', gender: '', address: '',
  guardianName: '', guardianRelation: '', guardianPhone: '', guardianEmail: '',
};

export default function Students() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get('/students');
      setStudents(data);
      setFiltered(data);
    } catch (err) {
      setError('Unable to fetch students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(students.filter(s =>
      s.user?.name?.toLowerCase().includes(q) ||
      s.user?.email?.toLowerCase().includes(q) ||
      s.course?.toLowerCase().includes(q) ||
      s.rollNumber?.toLowerCase().includes(q)
    ));
  }, [search, students]);

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const handleSubmit = async () => {
    setSaving(true);
    setError(''); setSuccess('');
    try {
      await api.post('/students', {
        ...form, role: 'student',
        guardian: { name: form.guardianName, relation: form.guardianRelation, phone: form.guardianPhone, email: form.guardianEmail },
      });
      setSuccess('Student added successfully');
      setOpen(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add student');
    } finally {
      setSaving(false);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" color="primary">Students</Typography>
          <Typography variant="body2" color="text.secondary">{students.length} total students</Typography>
        </Box>
        {isAdmin && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
            Add Student
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <TextField
        placeholder="Search by name, email, roll no, course…"
        value={search} onChange={(e) => setSearch(e.target.value)}
        size="small" sx={{ mb: 2, width: 320 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment> }}
      />

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'primary.main' }}>
            <TableRow>
              {['Name', 'Email', 'Roll No', 'Class', 'Course', 'Phone', 'Actions'].map(h => (
                <TableCell key={h} sx={{ color: 'white', fontWeight: 700 }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4 }}><CircularProgress /></TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>No students found</TableCell></TableRow>
            ) : filtered.map((s) => (
              <TableRow key={s._id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Person fontSize="small" color="action" />
                    <Typography fontWeight={500}>{s.user?.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>{s.user?.email}</TableCell>
                <TableCell><Chip label={s.rollNumber || '–'} size="small" /></TableCell>
                <TableCell>{s.class} {s.section}</TableCell>
                <TableCell>{s.course || '–'}</TableCell>
                <TableCell>{s.phone || '–'}</TableCell>
                <TableCell>
                  <Tooltip title="View Profile">
                    <IconButton component={Link} to={`/students/${s._id}`} color="primary" size="small">
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Student Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add New Student</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><TextField label="Full Name" fullWidth required value={form.name} onChange={set('name')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Email" type="email" fullWidth required value={form.email} onChange={set('email')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Password" type="password" fullWidth required value={form.password} onChange={set('password')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Roll Number" fullWidth value={form.rollNumber} onChange={set('rollNumber')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Class" fullWidth value={form.class} onChange={set('class')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Section" fullWidth value={form.section} onChange={set('section')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Course" fullWidth value={form.course} onChange={set('course')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Phone" fullWidth value={form.phone} onChange={set('phone')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Date of Birth" type="date" fullWidth InputLabelProps={{ shrink: true }} value={form.dateOfBirth} onChange={set('dateOfBirth')} /></Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select value={form.gender} label="Gender" onChange={set('gender')}>
                  <MenuItem value="male">Male</MenuItem>
                  <MenuItem value="female">Female</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}><TextField label="Address" fullWidth value={form.address} onChange={set('address')} /></Grid>
            <Grid item xs={12}><Divider><Typography variant="caption" color="text.secondary">Guardian Info</Typography></Divider></Grid>
            <Grid item xs={12} sm={6}><TextField label="Guardian Name" fullWidth value={form.guardianName} onChange={set('guardianName')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Relation" fullWidth value={form.guardianRelation} onChange={set('guardianRelation')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Guardian Phone" fullWidth value={form.guardianPhone} onChange={set('guardianPhone')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Guardian Email" type="email" fullWidth value={form.guardianEmail} onChange={set('guardianEmail')} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving}>
            {saving ? <CircularProgress size={20} color="inherit" /> : 'Create Student'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
