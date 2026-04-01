import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Typography, Alert, Card, CardContent, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Chip,
  LinearProgress, CircularProgress, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, Grid, IconButton, Tooltip,
} from '@mui/material';
import { AttachMoney, Add, Payment } from '@mui/icons-material';

export default function Fees() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  // ── student view state ──
  const [fees, setFees] = useState(null);
  const [studentId, setStudentId] = useState(null);
  const [payOpen, setPayOpen] = useState(false);
  const [payForm, setPayForm] = useState({ amount: '', method: 'cash', reference: '' });

  // ── admin view state ──
  const [allFees, setAllFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ studentId: '', amountDue: '', dueDate: '', description: '' });
  const [adminPayOpen, setAdminPayOpen] = useState(false);
  const [adminPayTarget, setAdminPayTarget] = useState(null); // studentId
  const [adminPayForm, setAdminPayForm] = useState({ amount: '', method: 'cash', reference: '' });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isAdmin) loadAdmin();
    else loadStudent();
  }, [user]);

  const loadAdmin = async () => {
    try {
      const [fRes, sRes] = await Promise.allSettled([api.get('/fees'), api.get('/students')]);
      if (fRes.status === 'fulfilled') setAllFees(fRes.value.data);
      if (sRes.status === 'fulfilled') setStudents(sRes.value.data);
    } catch {
      setError('Unable to load fee data');
    } finally {
      setLoading(false);
    }
  };

  const loadStudent = async () => {
    try {
      const profileRes = await api.get('/students/me');
      const sid = profileRes.data._id;
      setStudentId(sid);
      const { data } = await api.get(`/fees/${sid}`);
      setFees(data);
    } catch (err) {
      if (err.response?.status === 404) setError('No fee record found. Contact administration.');
      else setError('Unable to load fee details');
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    setSaving(true); setError(''); setSuccess('');
    try {
      const { data } = await api.post(`/fees/${studentId}/pay`, payForm);
      setFees(data);
      setSuccess('Payment recorded successfully');
      setPayOpen(false);
      setPayForm({ amount: '', method: 'cash', reference: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
    } finally { setSaving(false); }
  };

  const handleCreate = async () => {
    setSaving(true); setError(''); setSuccess('');
    try {
      const { data } = await api.post('/fees', createForm);
      setSuccess('Fee record created');
      setCreateOpen(false);
      setCreateForm({ studentId: '', amountDue: '', dueDate: '', description: '' });
      loadAdmin();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create fee record');
    } finally { setSaving(false); }
  };

  const handleAdminPay = async () => {
    setSaving(true); setError(''); setSuccess('');
    try {
      await api.post(`/fees/${adminPayTarget}/pay`, adminPayForm);
      setSuccess('Payment recorded');
      setAdminPayOpen(false);
      setAdminPayForm({ amount: '', method: 'cash', reference: '' });
      loadAdmin();
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
    } finally { setSaving(false); }
  };

  const paid = fees?.amountPaid || 0;
  const due = fees?.amountDue || 0;
  const pct = due > 0 ? Math.min((paid / due) * 100, 100) : 0;
  const balance = due - paid;

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}><CircularProgress /></Box>;

  // ─────────────────── ADMIN VIEW ───────────────────
  if (isAdmin) {
    return (
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h5" color="primary">Fees</Typography>
            <Typography variant="body2" color="text.secondary">{allFees.length} fee records</Typography>
          </Box>
          <Button variant="contained" startIcon={<Add />} onClick={() => setCreateOpen(true)}>Create Fee Record</Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ bgcolor: 'primary.main' }}>
              <TableRow>
                {['Student', 'Total Due', 'Paid', 'Balance', 'Due Date', 'Status', 'Action'].map(h => (
                  <TableCell key={h} sx={{ color: 'white', fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {allFees.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>No fee records found</TableCell></TableRow>
              ) : allFees.map((f) => {
                const bal = f.amountDue - f.amountPaid;
                return (
                  <TableRow key={f._id} hover>
                    <TableCell>
                      <Typography fontWeight={500}>{f.student?.user?.name || '–'}</Typography>
                      <Typography variant="caption" color="text.secondary">{f.student?.rollNumber}</Typography>
                    </TableCell>
                    <TableCell>₹{f.amountDue?.toLocaleString()}</TableCell>
                    <TableCell sx={{ color: 'success.main', fontWeight: 600 }}>₹{f.amountPaid?.toLocaleString()}</TableCell>
                    <TableCell sx={{ color: bal > 0 ? 'error.main' : 'success.main', fontWeight: 600 }}>₹{Math.max(bal, 0).toLocaleString()}</TableCell>
                    <TableCell>{f.dueDate ? new Date(f.dueDate).toLocaleDateString() : '–'}</TableCell>
                    <TableCell>
                      <Chip label={bal <= 0 ? 'Cleared' : 'Pending'} color={bal <= 0 ? 'success' : 'warning'} size="small" />
                    </TableCell>
                    <TableCell>
                      <Tooltip title="Record Payment">
                        <span>
                          <IconButton
                            color="primary" size="small" disabled={bal <= 0}
                            onClick={() => { setAdminPayTarget(f.student._id); setAdminPayOpen(true); }}
                          >
                            <Payment />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Create Fee Record Dialog */}
        <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Create Fee Record</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
              <FormControl fullWidth>
                <InputLabel>Student</InputLabel>
                <Select value={createForm.studentId} label="Student" onChange={(e) => setCreateForm({ ...createForm, studentId: e.target.value })}>
                  <MenuItem value="">Select student</MenuItem>
                  {students.map((s) => <MenuItem key={s._id} value={s._id}>{s.user?.name} ({s.rollNumber})</MenuItem>)}
                </Select>
              </FormControl>
              <TextField label="Amount Due (₹)" type="number" fullWidth value={createForm.amountDue} onChange={(e) => setCreateForm({ ...createForm, amountDue: e.target.value })} />
              <TextField label="Due Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={createForm.dueDate} onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })} />
              <TextField label="Description" fullWidth value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreate} disabled={saving || !createForm.studentId || !createForm.amountDue}>
              {saving ? <CircularProgress size={18} color="inherit" /> : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Admin Record Payment Dialog */}
        <Dialog open={adminPayOpen} onClose={() => setAdminPayOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Record Payment</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
              <TextField label="Amount (₹)" type="number" fullWidth value={adminPayForm.amount} onChange={(e) => setAdminPayForm({ ...adminPayForm, amount: e.target.value })} />
              <FormControl fullWidth>
                <InputLabel>Method</InputLabel>
                <Select value={adminPayForm.method} label="Method" onChange={(e) => setAdminPayForm({ ...adminPayForm, method: e.target.value })}>
                  <MenuItem value="cash">Cash</MenuItem>
                  <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                  <MenuItem value="card">Card</MenuItem>
                  <MenuItem value="upi">UPI</MenuItem>
                </Select>
              </FormControl>
              <TextField label="Reference / Transaction ID" fullWidth value={adminPayForm.reference} onChange={(e) => setAdminPayForm({ ...adminPayForm, reference: e.target.value })} />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setAdminPayOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleAdminPay} disabled={saving || !adminPayForm.amount}>
              {saving ? <CircularProgress size={18} color="inherit" /> : 'Confirm Payment'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  // ─────────────────── STUDENT VIEW ───────────────────
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" color="primary">Fees</Typography>
          <Typography variant="body2" color="text.secondary">Fee summary and payment history</Typography>
        </Box>
        {fees && balance > 0 && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setPayOpen(true)}>Make Payment</Button>
        )}
      </Box>

      {error && <Alert severity={error.includes('No fee') ? 'info' : 'error'} sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      {fees && (
        <>
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            {[
              { label: 'Total Due', value: `₹${due.toLocaleString()}`, color: 'error.main' },
              { label: 'Amount Paid', value: `₹${paid.toLocaleString()}`, color: 'success.main' },
              { label: 'Balance', value: `₹${Math.max(balance, 0).toLocaleString()}`, color: balance > 0 ? 'warning.main' : 'success.main' },
            ].map((s) => (
              <Grid item xs={12} sm={4} key={s.label}>
                <Card><CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">{s.label}</Typography>
                  <Typography variant="h4" fontWeight={700} sx={{ color: s.color }}>{s.value}</Typography>
                </CardContent></Card>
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
      )}

      <Dialog open={payOpen} onClose={() => setPayOpen(false)} maxWidth="xs" fullWidth>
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
          <Button onClick={() => setPayOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handlePay} disabled={saving || !payForm.amount}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Confirm Payment'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}