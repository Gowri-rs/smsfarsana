import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Grid, Card, CardContent, Typography, Alert,
  CircularProgress, Avatar, Skeleton,
} from '@mui/material';
import { People, Class, Notifications, School } from '@mui/icons-material';

const StatCard = ({ title, value, icon, color, loading }) => (
  <Card>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2.5 }}>
      <Avatar sx={{ bgcolor: `${color}.light`, width: 52, height: 52 }}>
        <Box sx={{ color: `${color}.main` }}>{icon}</Box>
      </Avatar>
      <Box>
        <Typography variant="body2" color="text.secondary" gutterBottom>{title}</Typography>
        {loading ? <Skeleton width={60} height={36} /> : (
          <Typography variant="h4" fontWeight={700}>{value}</Typography>
        )}
      </Box>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: '–', classes: '–', notifications: '–' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const result = { students: '–', classes: '–', notifications: '–' };
      const errors = [];
      const safe = async (key, path) => {
        try {
          const res = await api.get(path);
          result[key] = Array.isArray(res.data) ? res.data.length : res.data;
        } catch (err) {
          if (err.response?.status !== 403 && err.response?.status !== 401)
            errors.push(`${key}: ${err.response?.data?.message || err.message}`);
        }
      };
      const tasks = [safe('notifications', '/notifications')];
      if (user?.role === 'admin' || user?.role === 'teacher') {
        tasks.push(safe('students', '/students'), safe('classes', '/classes'));
      }
      await Promise.all(tasks);
      setStats(result);
      if (errors.length) setError(errors.join(' | '));
      setLoading(false);
    }
    fetchStats();
  }, [user]);

  const roleLabel = { admin: 'Administrator', teacher: 'Teacher', student: 'Student', parent: 'Parent' };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" color="primary">Dashboard</Typography>
        <Typography variant="body2" color="text.secondary">
          Welcome back, <strong>{user?.name}</strong> — {roleLabel[user?.role] || user?.role}
        </Typography>
      </Box>

      {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2.5}>
        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard title="Total Students" value={stats.students} icon={<People />} color="primary" loading={loading} />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard title="Classes" value={stats.classes} icon={<Class />} color="secondary" loading={loading} />
            </Grid>
          </>
        )}
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Notifications" value={stats.notifications} icon={<Notifications />} color="warning" loading={loading} />
        </Grid>
      </Grid>

      <Card sx={{ mt: 3 }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
            <School />
          </Avatar>
          <Box>
            <Typography variant="h6">Student Management System</Typography>
            <Typography variant="body2" color="text.secondary">
              Manage students, attendance, marks, fees and more — all in one place.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
