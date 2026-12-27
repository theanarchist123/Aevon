import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { Button, IconButton, InputBase, Paper } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import RewardsCard from '../components/layout/RewardsCard.jsx';
import TopCreators from '../components/layout/TopCreators.jsx';
import CreatePost from '../components/post/CreatePost.jsx';
import PostList from '../components/post/PostList.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';

const TABS = [
  { id: 'all', label: 'All Posts', params: {} },
  { id: 'liked', label: 'Most Liked', params: { sort: 'liked' } },
  { id: 'commented', label: 'Most Commented', params: { sort: 'commented' } },
  { id: 'following', label: 'Following', params: { following: true } },
  { id: 'mine', label: 'My Posts', params: {} },
];

export default function FeedPage() {
  const { user } = useAuth();
  const { rewards, refreshRewards } = useOutletContext();
  const { state } = useLocation();
  const composer = useRef(null);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');

  // Debounce so that typing does not fire a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const params = useMemo(() => {
    const base = { ...TABS.find((t) => t.id === tab).params };
    if (tab === 'mine') base.author = user.id;
    if (query) base.q = query;
    return base;
  }, [tab, query, user.id]);

  const feed = useFeed(params);
  const compose = useCallback(() => composer.current?.focus(), []);

  useEffect(() => {
    if (state?.compose) compose();
  }, [state?.compose, compose]);

  const handleCreated = (post) => {
    refreshRewards();
    if ((tab === 'all' || tab === 'mine') && !query) feed.prepend(post);
    else {
      setTab('all');
      setSearch('');
    }
  };

  return (
    <>
      <main className="column">
        <Paper variant="outlined" component="form" role="search" onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }} sx={{ display: 'flex', alignItems: 'center', pl: 2.5, pr: 1, py: 0.5, borderRadius: 99 }}>
          <InputBase value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users, posts…" fullWidth inputProps={{ 'aria-label': 'Search posts and users', maxLength: 60 }} />
          {search && <IconButton aria-label="Clear search" onClick={() => setSearch('')}><CloseIcon fontSize="small" /></IconButton>}
          <IconButton type="submit" color="primary" aria-label="Search"><SearchIcon /></IconButton>
        </Paper>

        <div className="rail-inline"><RewardsCard rewards={rewards} onCompose={compose} /></div>
        <CreatePost ref={composer} onCreated={handleCreated} showBonus={rewards && !rewards.postedToday} />

        <div className="pills" role="tablist" aria-label="Feed filters">
          {TABS.map((item) => (
            <Button key={item.id} role="tab" aria-selected={tab === item.id} variant={tab === item.id ? 'contained' : 'outlined'} color={tab === item.id ? 'primary' : 'inherit'} onClick={() => setTab(item.id)} sx={{ flexShrink: 0, px: 2.5, ...(tab !== item.id && { borderColor: 'divider', color: 'text.secondary' }) }}>
              {item.label}
            </Button>
          ))}
        </div>

        <PostList
          feed={feed}
          onActivity={refreshRewards}
          empty={
            query
              ? { emoji: '🔍', title: 'No matches', subtitle: `Nothing found for “${query}”.` }
              : tab === 'following'
                ? { emoji: '🤝', title: 'Nothing here yet', subtitle: 'Follow people to see their posts in this tab.' }
                : { emoji: '📝', title: 'No posts yet', subtitle: 'Be the first to share something.', actionLabel: 'Create a post', onAction: compose }
          }
        />
      </main>

      <aside className="rail">
        <div className="stack sticky">
          <RewardsCard rewards={rewards} onCompose={compose} />
          <TopCreators />
        </div>
      </aside>
    </>
  );
}
