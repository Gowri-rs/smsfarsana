import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  AppBar, Toolbar, Typography, Drawer, List, ListItemButton,
  ListItemIcon, ListItemText, Box, Avatar, Chip, IconButton,
  Divider, Tooltip, useTheme, useMediaQuery,
} from '@mui/material';
import {
  Dashboard, People, School, Class, EventNote, Grade,
  AttachMoney, Notifications, Assessment, Logout, Menu, Person,
} from '@mui/icons-material';
import { AdminPanelSettings } from '@mui/icons-material';

const DRAWER_WIDTH = 240;

const allLinks = [
  { to: '/', label: 'Dashboard', icon: <Dashboard /> },
  { to: '/students', label: 'Students', icon: <People /> },
  { to: '/teachers', label: 'Teachers', icon: <School /> },
  { to: '/classes', label: 'Classes', icon: <Class /> },
  { to: '/attendance', label: 'Attendance', icon: <EventNote /> },
  { to: '/marks', label: 'Marks', icon: <Grade /> },
  { to: '/fees', label: 'Fees', icon: <AttachMoney /> },
  { to: '/notifications', label: 'Notifications', icon: <Notifications /> },
  { to: '/reports', label: 'Reports', icon: <Assessment /> },
  { to: '/profile', label: 'My Profile', icon: <AdminPanelSettings /> },
];

const studentLinks = [
  { to: '/', label: 'Dashboard', icon: <Dashboard /> },
  { to: '/students/me', label: 'My Profile', icon: <Person /> },
  { to: '/attendance', label: 'Attendance', icon: <EventNote /> },
  { to: '/marks', label: 'Marks', icon: <Grade /> },
  { to: '/fees', label: 'Fees', icon: <AttachMoney /> },
  { to: '/notifications', label: 'Notifications', icon: <Notifications /> },
];

const roleColors = { admin: 'error', teacher: 'primary', student: 'success', parent: 'warning' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const links = user?.role === 'student' ? studentLinks : allLinks;

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#1565C0' }}>
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <School sx={{ color: 'white', fontSize: 28 }} />
        <Typography variant="h6" sx={{ color: 'white', fontWeight: 700, fontSize: 16 }}>
          SMS Portal
        </Typography>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)' }} />
      <List sx={{ flex: 1, px: 1, py: 1.5 }}>
        {links.map((link) => (
          <ListItemButton
            key={link.to}
            component={NavLink}
            to={link.to}
            end={link.to === '/'}
            onClick={() => setMobileOpen(false)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              color: 'rgba(255,255,255,0.75)',
              '&.active': {
                bgcolor: 'rgba(255,255,255,0.18)',
                color: 'white',
                '& .MuiListItemIcon-root': { color: 'white' },
              },
              '&:hover': { bgcolor: 'rgba(255,255,255,0.1)', color: 'white' },
            }}
          >
            <ListItemIcon sx={{ color: 'rgba(255,255,255,0.75)', minWidth: 36 }}>
              {link.icon}
            </ListItemIcon>
            <ListItemText primary={link.label} primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} />
          </ListItemButton>
        ))}
      </List>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)' }} />
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: 'rgba(255,255,255,0.25)', fontSize: 14 }}>
            {user?.name?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ color: 'white', fontSize: 13, fontWeight: 600 }} noWrap>
              {user?.name}
            </Typography>
            <Chip
              label={user?.role}
              size="small"
              color={roleColors[user?.role] || 'default'}
              sx={{ height: 18, fontSize: 10, fontWeight: 700 }}
            />
          </Box>
        </Box>
        <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, color: 'rgba(255,255,255,0.75)', '&:hover': { bgcolor: 'rgba(255,0,0,0.15)', color: 'white' } }}>
          <ListItemIcon sx={{ color: 'rgba(255,255,255,0.75)', minWidth: 36 }}><Logout fontSize="small" /></ListItemIcon>
          <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: 14 }} />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {isMobile && (
        <AppBar position="fixed" sx={{ bgcolor: '#1565C0', zIndex: theme.zIndex.drawer + 1 }}>
          <Toolbar>
            <IconButton color="inherit" onClick={() => setMobileOpen(true)} sx={{ mr: 1 }}>
              <Menu />
            </IconButton>
            <School sx={{ mr: 1 }} />
            <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>SMS Portal</Typography>
            <Tooltip title="Logout">
              <IconButton color="inherit" onClick={handleLogout}><Logout /></IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>
      )}

      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        sx={{ width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', border: 'none' } }}
      >
        {drawerContent}
      </Drawer>

      <Box component="main" sx={{ flex: 1, p: 3, mt: isMobile ? 8 : 0, bgcolor: 'background.default', minHeight: '100vh' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
