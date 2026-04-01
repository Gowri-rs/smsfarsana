import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import {
  Box, Typography, Alert, Button, Grid, Card, CardContent,
  TextField, FormControl, InputLabel, Select, MenuItem,
  Chip, Avatar, Divider, CircularProgress, Paper,
} from '@mui/material';
import { Edit, Save, Cancel, Person, School, FamilyRestroom } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const InfoRow = ({ label, value }) => (
  <Box sx={{ display: 'flex', py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 160, fontWeight: 500 }}>{label}</Typography>
    <Typography variant="body2">{value || '–'}</Typography>
  </Box>
);

export default function StudentProfile() {
  const { user } = useAuth();
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', rollNumber: '', class: '', section: '', course: '',
    phone: '', dateOfBirth: '', gender: '', address: '',
    guardianName: '', guardianRelation: '', guardianPhone: '', guardianEmail: '',
  });

  const load = async () => {
    try {
      
      const endpoint = (!id || id === 'me') ? '/students/me' : `/students/${id}`;
      const { data } = await api.get(endpoint);
      setStudent(data);
    } catch (err) {
      setError('Unable to load student profile');
    }
  };

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    if (!student) return;
    setForm({
      name: student.user?.name || '', email: student.user?.email || '',
      rollNumber: student.rollNumber || '', class: student.class || '',
      section: student.section || '', course: student.course || '',
      phone: student.phone || '',
      dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().slice(0, 10) : '',
      gender: student.gender || '', address: student.address || '',
      guardianName: student.guardian?.name || '', guardianRelation: student.guardian?.relation || '',
      guardianPhone: student.guardian?.phone || '', guardianEmail: student.guardian?.email || '',
    });
  }, [student]);

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const handleSave = async () => {
    setSaving(true); setError(''); setSuccess('');
    try {
      const payload = {
        ...form,
        guardian: { name: form.guardianName, relation: form.guardianRelation, phone: form.guardianPhone, email: form.guardianEmail },
      };
      const { data } = await api.put('/students/me', payload);
      setStudent(data);
      setEditing(false);
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (!student && !error) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  if (error && !student) return <Alert severity="error">{error}</Alert>;

const isAdmin = user?.role === 'admin';  // add useAuth import if not present
  const isMe = id === 'me' || isAdmin;
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" color="primary">Student Profile</Typography>
          <Typography variant="body2" color="text.secondary">Roll No: {student.rollNumber}</Typography>
        </Box>
        {isMe && !editing && (
          <Button variant="outlined" startIcon={<Edit />} onClick={() => setEditing(true)}>Edit Profile</Button>
        )}
        {editing && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" startIcon={<Cancel />} onClick={() => setEditing(false)}>Cancel</Button>
            <Button variant="contained" startIcon={<Save />} onClick={handleSave} disabled={saving}>
              {saving ? <CircularProgress size={18} color="inherit" /> : 'Save'}
            </Button>
          </Box>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      {!editing ? (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', fontSize: 32, mx: 'auto', mb: 2 }}>
                  {student.user?.name?.[0]?.toUpperCase()}
                </Avatar>
                <Typography variant="h6" fontWeight={700}>{student.user?.name}</Typography>
                <Typography variant="body2" color="text.secondary">{student.user?.email}</Typography>
                <Chip label="Student" color="success" size="small" sx={{ mt: 1 }} />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Person color="primary" />
                  <Typography variant="h6" fontWeight={600}>Personal Info</Typography>
                </Box>
                <InfoRow label="Roll Number" value={student.rollNumber} />
                <InfoRow label="Class" value={`${student.class} ${student.section || ''}`} />
                <InfoRow label="Course" value={student.course} />
                <InfoRow label="Phone" value={student.phone} />
                <InfoRow label="Gender" value={student.gender} />
                <InfoRow label="Address" value={student.address} />
                <InfoRow label="Date of Birth" value={student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : null} />
              </CardContent>
            </Card>

            {student.guardian?.name && (
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <FamilyRestroom color="primary" />
                    <Typography variant="h6" fontWeight={600}>Guardian</Typography>
                  </Box>
                  <InfoRow label="Name" value={student.guardian?.name} />
                  <InfoRow label="Relation" value={student.guardian?.relation} />
                  <InfoRow label="Phone" value={student.guardian?.phone} />
                  <InfoRow label="Email" value={student.guardian?.email} />
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      ) : (
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Edit Profile</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><TextField label="Full Name" fullWidth value={form.name} onChange={set('name')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Email" type="email" fullWidth value={form.email} onChange={set('email')} /></Grid>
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

              <Grid item xs={12}><Divider><Typography variant="caption" color="text.secondary">Guardian</Typography></Divider></Grid>
              <Grid item xs={12} sm={6}><TextField label="Guardian Name" fullWidth value={form.guardianName} onChange={set('guardianName')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Relation" fullWidth value={form.guardianRelation} onChange={set('guardianRelation')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Guardian Phone" fullWidth value={form.guardianPhone} onChange={set('guardianPhone')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Guardian Email" type="email" fullWidth value={form.guardianEmail} onChange={set('guardianEmail')} /></Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
