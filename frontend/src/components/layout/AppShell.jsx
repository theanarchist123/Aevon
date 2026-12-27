import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, BottomNavigation, BottomNavigationAction, Box, Button, Chip, IconButton, ListItemButton, ListItemIcon, ListItemText, Paper, Toolbar, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LeaderboardRoundedIcon from '@mui/icons-material/LeaderboardRounded';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import StarsIcon from '@mui/icons-material/Stars';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUi } from '../../context/UiContext.jsx';
import { useRewards } from '../../hooks/useRewards.js';
import UserAvatar from '../common/UserAvatar.jsx';

/** Top bar, side navigation (desktop) and bottom navigation (mobile). */
export default function AppShell() {
  const { user, logout } = useAuth();
  const { mode, toggleMode } = useUi();
  const { rewards, refresh } = useRewards();
  const [title, setTitle] = useState('Social');
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const links = [
    { to: '/', label: 'Social', icon: <PublicRoundedIcon /> },
    { to: '/leaderboard', label: 'Leaderboard', icon: <LeaderboardRoundedIcon /> },
    { to: `/u/${user.id}`, label: 'Profile', icon: <PersonRoundedIcon /> },
  ];

  useEffect(() => {
    setTitle(links.find((link) => link.to === pathname)?.label || 'Social');
    window.scrollTo(0, 0);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // "+" always lands on the composer, from any page.
  const compose = () => navigate('/', { state: { compose: Date.now() } });

  return (
    <>
      <AppBar position="sticky" color="transparent" elevation={0} sx={{ backdropFilter: 'blur(18px)', borderBottom: '1px solid', borderColor: 'divider', bgcolor: mode === 'dark' ? 'rgba(10,15,29,.92)' : 'rgba(243,245,250,.92)' }}>
        <Toolbar sx={{ width: '100%', maxWidth: 1240, mx: 'auto', gap: 1 }}>
          <Typography variant="h5" component="h1" sx={{ flex: 1 }}>{title}</Typography>
          {rewards && (
            <Tooltip title="Points earned today">
              <Chip icon={<StarsIcon sx={{ color: '#facc15 !important' }} />} label={rewards.earned} sx={{ fontWeight: 800, height: 36, borderRadius: 99 }} />
            </Tooltip>
          )}
          <IconButton onClick={toggleMode} aria-label="Toggle light or dark theme" sx={{ color: '#facc15' }}>
            {mode === 'dark' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon sx={{ color: 'warning.main' }} />}
          </IconButton>
          <Tooltip title="Log out">
            <IconButton onClick={logout} aria-label="Log out"><LogoutRoundedIcon /></IconButton>
          </Tooltip>
          <IconButton component={Link} to={`/u/${user.id}`} aria-label="Your profile" sx={{ p: 0.25 }}>
            <UserAvatar name={user.name} username={user.username} size={38} sx={{ outline: '2px solid #10b981', outlineOffset: 2 }} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <div className="shell">
        <nav className="side">
          <Box className="sticky">
            {links.map((link) => (
              <ListItemButton key={link.to} component={Link} to={link.to} selected={pathname === link.to} sx={{ borderRadius: 99, mb: 0.5 }}>
                <ListItemIcon sx={{ color: pathname === link.to ? 'primary.main' : 'inherit' }}>{link.icon}</ListItemIcon>
                <ListItemText primary={link.label} slotProps={{ primary: { fontWeight: 700 } }} />
              </ListItemButton>
            ))}
            <Button variant="outlined" size="large" fullWidth startIcon={<AddIcon />} onClick={compose} sx={{ mt: 2 }}>New post</Button>
          </Box>
        </nav>
        <Outlet context={{ rewards, refreshRewards: refresh }} />
      </div>

      <Paper className="bottom-nav" square sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 10, borderTop: '1px solid', borderColor: 'divider', pb: 'env(safe-area-inset-bottom)' }}>
        <BottomNavigation showLabels value={pathname} sx={{ bgcolor: 'transparent', height: 64 }}>
          {links.map((link) => (
            <BottomNavigationAction key={link.to} label={link.label} value={link.to} icon={link.icon} component={Link} to={link.to} />
          ))}
        </BottomNavigation>
      </Paper>
      <IconButton className="bottom-nav" onClick={compose} aria-label="New post" sx={{ position: 'fixed', right: 16, bottom: 'calc(80px + env(safe-area-inset-bottom))', zIndex: 11, width: 58, height: 58, color: 'primary.main', bgcolor: 'background.default', border: '2px solid', borderColor: 'primary.main', '&:hover': { bgcolor: 'background.paper' } }}>
        <AddIcon />
      </IconButton>
    </>
  );
}
