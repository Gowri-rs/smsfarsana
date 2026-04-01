import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Card, CardContent, TextField, Button, Typography, Alert,
  Select, MenuItem, FormControl, InputLabel, Grid, CircularProgress, Divider,
} from '@mui/material';
import { School } from '@mui/icons-material';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student',
    rollNumber: '', class: '', section: '', dateOfBirth: '',
    gender: '', address: '', course: '', phone: '',
    guardianName: '', guardianRelation: '', guardianPhone: '', guardianEmail: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        guardian: { name: form.guardianName, relation: form.guardianRelation, phone: form.guardianPhone, email: form.guardianEmail },
      };
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem('token', data.token);
      login(data);
      navigate(data.role === 'student' ? '/students/me' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#F0F4F8', py: 4 }}>
      <Card sx={{ width: '100%', maxWidth: 600, mx: 2 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{ display: 'inline-flex', p: 1.5, bgcolor: 'primary.main', borderRadius: '50%', mb: 1.5 }}>
              <School sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Typography variant="h5" color="primary">Create Account</Typography>
            <Typography variant="body2" color="text.secondary">Fill in the details below</Typography>
          </Box>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><TextField label="Full Name" fullWidth required value={form.name} onChange={set('name')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Email" type="email" fullWidth required value={form.email} onChange={set('email')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Password" type="password" fullWidth required value={form.password} onChange={set('password')} /></Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select value={form.role} label="Role" onChange={set('role')}>
                    <MenuItem value="student">Student</MenuItem>
                    <MenuItem value="teacher">Teacher</MenuItem>
                    <MenuItem value="parent">Parent</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {form.role === 'student' && (
                <>
                  <Grid item xs={12}><Divider><Typography variant="caption" color="text.secondary">Student Details</Typography></Divider></Grid>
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
                </>
              )}
            </Grid>

            <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 3, py: 1.4 }} disabled={loading}>
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Register'}
            </Button>
          </Box>
          <Typography variant="body2" textAlign="center" sx={{ mt: 2.5 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#1565C0', fontWeight: 600 }}>Sign In</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
