import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Alert, Card, CardContent, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Chip,
  LinearProgress, CircularProgress, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, Grid,
} from '@mui/material';
import { AttachMoney, Add } from '@mui/icons-material';

export default function Fees() {
  const { user } = useAuth();
  const [fees, setFees] = useState(null);
  const [studentId, setStudentId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [payForm, setPayForm] = useState({ amount: '', method: 'cash', reference: '' });

  useEffect(() => {
    async function load() {
      try {
        // Get the student profile first to get the student _id (not user _id)
        const profileRes = await api.get('/students/me');
        const sid = profileRes.data._id;
        setStudentId(sid);
        const { data } = await api.get(`/fees/${sid}`);
        setFees(data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('No fee record found. Contact administration.');
        } else {
          setError('Unable to load fee details');
        }
      } finally {
        setLoading(false);
      }
    }
    // Admins/teachers can see fees list; students fetch own
    if (user?.role === 'student') {
      load();
    } else {
      setLoading(false);
      setError('Fee details are available for students only.');
    }
  }, [user]);

  const handlePay = async () => {
    setSaving(true); setError(''); setSuccess('');
    try {
      const { data } = await api.post(`/fees/${studentId}/pay`, payForm);
      setFees(data);
      setSuccess('Payment recorded successfully');
      setOpen(false);
      setPayForm({ amount: '', method: 'cash', reference: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
    } finally {
      setSaving(false);
    }
  };

  const paid = fees?.amountPaid || 0;
  const due = fees?.amountDue || 0;
  const pct = due > 0 ? Math.min((paid / due) * 100, 100) : 0;
  const balance = due - paid;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" color="primary">Fees</Typography>
          <Typography variant="body2" color="text.secondary">Fee summary and payment history</Typography>
        </Box>
        {fees && balance > 0 && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>Make Payment</Button>
        )}
      </Box>

      {error && <Alert severity={error.includes('No fee') ? 'info' : 'error'} sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}><CircularProgress /></Box>
      ) : fees ? (
        <>
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            {[
              { label: 'Total Due', value: `₹${due.toLocaleString()}`, color: 'error.main' },
              { label: 'Amount Paid', value: `₹${paid.toLocaleString()}`, color: 'success.main' },
              { label: 'Balance', value: `₹${Math.max(balance, 0).toLocaleString()}`, color: balance > 0 ? 'warning.main' : 'success.main' },
            ].map((s) => (
              <Grid item xs={12} sm={4} key={s.label}>
                <Card>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">{s.label}</Typography>
                    <Typography variant="h4" fontWeight={700} sx={{ color: s.color }}>{s.value}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" fontWeight={600}>Payment Progress</Typography>
                <Typography variant="body2" color="text.secondary">{pct.toFixed(0)}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={pct} color={pct === 100 ? 'success' : 'primary'} sx={{ height: 10, borderRadius: 5 }} />
              {fees.dueDate && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Due date: {new Date(fees.dueDate).toLocaleDateString()}
                </Typography>
              )}
            </CardContent>
          </Card>

          <Typography variant="h6" fontWeight={600} sx={{ mb: 1.5 }}>Payment History</Typography>
          <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
            <Table>
              <TableHead sx={{ bgcolor: 'primary.main' }}>
                <TableRow>
                  {['Date', 'Amount', 'Method', 'Reference'].map(h => (
                    <TableCell key={h} sx={{ color: 'white', fontWeight: 700 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {fees.payments?.length === 0 ? (
                  <TableRow><TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>No payments yet</TableCell></TableRow>
                ) : fees.payments?.map((p, i) => (
                  <TableRow key={i} hover>
                    <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                    <TableCell><Typography fontWeight={600} color="success.main">₹{p.amount?.toLocaleString()}</Typography></TableCell>
                    <TableCell><Chip label={p.method} size="small" /></TableCell>
                    <TableCell>{p.reference || '–'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      ) : null}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Make a Payment</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
            <TextField label="Amount (₹)" type="number" fullWidth value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
            <FormControl fullWidth>
              <InputLabel>Payment Method</InputLabel>
              <Select value={payForm.method} label="Payment Method" onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                <MenuItem value="cash">Cash</MenuItem>
                <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                <MenuItem value="card">Card</MenuItem>
                <MenuItem value="upi">UPI</MenuItem>
              </Select>
            </FormControl>
            <TextField label="Reference / Transaction ID" fullWidth value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handlePay} disabled={saving || !payForm.amount}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Confirm Payment'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
