import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Alert, Grid, Card, CardContent, Avatar,
  Chip, CircularProgress, Divider,
} from '@mui/material';
import { School } from '@mui/icons-material';

export default function Teachers() {
  const { user } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        if (user?.role === 'admin') {
          const { data } = await api.get('/teachers');
          setTeachers(data);
        } else {
          const { data } = await api.get('/teachers/profile');
          setTeachers([data]);
        }
      } catch (err) {
        setError('Unable to load teacher data');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" color="primary">Teachers</Typography>
        <Typography variant="body2" color="text.secondary">{teachers.length} teacher(s)</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}><CircularProgress /></Box>
      ) : teachers.length === 0 ? (
        <Card><CardContent sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>No teachers found</CardContent></Card>
      ) : (
        <Grid container spacing={2.5}>
          {teachers.map((t) => (
            <Grid item xs={12} sm={6} md={4} key={t._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 50, height: 50 }}>
                      {t.user?.name?.[0]?.toUpperCase() || <School />}
                    </Avatar>
                    <Box>
                      <Typography fontWeight={700}>{t.user?.name}</Typography>
                      <Typography variant="body2" color="text.secondary">{t.user?.email}</Typography>
                    </Box>
                  </Box>
                  <Divider sx={{ mb: 1.5 }} />
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>Subjects</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1.5 }}>
                    {t.subjects?.length ? t.subjects.map((s) => (
                      <Chip key={s} label={s} size="small" color="primary" variant="outlined" />
                    )) : <Typography variant="body2" color="text.disabled">None assigned</Typography>}
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>Classes</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {t.classes?.length ? t.classes.map((c) => (
                      <Chip key={c} label={c} size="small" />
                    )) : <Typography variant="body2" color="text.disabled">None assigned</Typography>}
                  </Box>
                  {t.bio && (
                    <Box sx={{ mt: 1.5 }}>
                      <Typography variant="body2" color="text.secondary">Bio</Typography>
                      <Typography variant="body2">{t.bio}</Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
