import { useEffect, useState } from 'react';
import api from '../api';
import {
  Box, Typography, Alert, Grid, Card, CardContent, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Chip, Tabs, Tab,
} from '@mui/material';
import { EventNote, Grade, AttachMoney } from '@mui/icons-material';

export default function Reports() {
  const [tab, setTab] = useState(0);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [fees, setFees] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [aRes, mRes, fRes] = await Promise.all([
          api.get('/reports/attendance'),
          api.get('/reports/marks'),
          api.get('/reports/fees'),
        ]);
        setAttendance(aRes.data.records || []);
        setMarks(mRes.data.records || []);
        setFees(fRes.data.records || []);
      } catch (err) {
        setError('Unable to load reports');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const statusColor = { present: 'success', absent: 'error', late: 'warning', excused: 'info' };

  const summaryCards = [
    { label: 'Attendance Records', count: attendance.length, icon: <EventNote />, color: 'primary' },
    { label: 'Mark Records', count: marks.length, icon: <Grade />, color: 'secondary' },
    { label: 'Fee Records', count: fees.length, icon: <AttachMoney />, color: 'success' },
  ];

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" color="primary">Reports</Typography>
        <Typography variant="body2" color="text.secondary">Overview of attendance, marks and fees</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {summaryCards.map((c) => (
          <Grid item xs={12} sm={4} key={c.label}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ p: 1.5, bgcolor: `${c.color}.light`, borderRadius: 2, color: `${c.color}.main` }}>{c.icon}</Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">{c.label}</Typography>
                  {loading ? <CircularProgress size={20} /> : <Typography variant="h4" fontWeight={700}>{c.count}</Typography>}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab label="Attendance" icon={<EventNote fontSize="small" />} iconPosition="start" />
          <Tab label="Marks" icon={<Grade fontSize="small" />} iconPosition="start" />
          <Tab label="Fees" icon={<AttachMoney fontSize="small" />} iconPosition="start" />
        </Tabs>

        <Box sx={{ p: 2 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
          ) : tab === 0 ? (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow>
                    {['Date', 'Student', 'Status', 'Remarks'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {attendance.slice(0, 50).map((r) => (
                    <TableRow key={r._id} hover>
                      <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                      <TableCell>{r.student?.rollNumber || '–'}</TableCell>
                      <TableCell><Chip label={r.status} color={statusColor[r.status]} size="small" /></TableCell>
                      <TableCell>{r.remarks || '–'}</TableCell>
                    </TableRow>
                  ))}
                  {attendance.length === 0 && <TableRow><TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>No records</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          ) : tab === 1 ? (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow>
                    {['Student', 'Subject', 'Score', 'Term'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {marks.slice(0, 50).map((m) => (
                    <TableRow key={m._id} hover>
                      <TableCell>{m.student?.rollNumber || '–'}</TableCell>
                      <TableCell>{m.subject}</TableCell>
                      <TableCell>{m.score}/{m.total}</TableCell>
                      <TableCell>{m.term || '–'}</TableCell>
                    </TableRow>
                  ))}
                  {marks.length === 0 && <TableRow><TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>No records</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow>
                    {['Student', 'Amount Due', 'Amount Paid', 'Balance'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {fees.slice(0, 50).map((f) => (
                    <TableRow key={f._id} hover>
                      <TableCell>{f.student || '–'}</TableCell>
                      <TableCell>₹{f.amountDue?.toLocaleString()}</TableCell>
                      <TableCell><Typography color="success.main" fontWeight={500}>₹{f.amountPaid?.toLocaleString()}</Typography></TableCell>
                      <TableCell>
                        <Chip
                          label={`₹${(f.amountDue - f.amountPaid).toLocaleString()}`}
                          color={f.amountDue <= f.amountPaid ? 'success' : 'warning'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {fees.length === 0 && <TableRow><TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>No records</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Card>
    </Box>
  );
}
