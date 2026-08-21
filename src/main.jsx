import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { FiBookmark, FiCompass, FiEdit2, FiGrid, FiHeart, FiHome, FiMessageCircle, FiMoreHorizontal, FiPlusSquare, FiSearch, FiSend, FiSun, FiTrash2, FiUpload, FiUser, FiX } from 'react-icons/fi'
import { BsMoonStars } from 'react-icons/bs'
import profileImage from '../images/profile.png'
import './styles.css'

const stories = [
  { name: 'your story', image: profileImage, own: true },
  { name: 'miso.days', image: 'https://picsum.photos/seed/miso-story/120/120' },
  { name: 'june.archive', image: 'https://picsum.photos/seed/june-story/120/120' },
  { name: 'seoul.walks', image: 'https://picsum.photos/seed/seoul-story/120/120' },
  { name: 'filmclub', image: 'https://picsum.photos/seed/film-story/120/120' },
]

const featuredPosts = [
  {
    id: 1,
    user: 'miso.days',
    location: 'Yeonnam-dong, Seoul',
    image: 'https://picsum.photos/seed/soft-window/900/1125',
    caption: '햇빛이 좋아서, 조금 천천히 걷는 오후.',
    time: '2시간 전',
    likes: 284,
    avatar: 'https://picsum.photos/seed/miso-avatar/100/100',
  },
  {
    id: 2,
    user: 'june.archive',
    location: 'Jeju, South Korea',
    image: 'https://picsum.photos/seed/jeju-blue/900/1125',
    caption: '파도 소리를 저장해 두고 싶은 날.',
    time: '어제',
    likes: 176,
    avatar: 'https://picsum.photos/seed/june-avatar/100/100',
  },
]

const captions = [
  '햇빛이 좋아서, 조금 천천히 걷는 오후.',
  '파도 소리를 저장해 두고 싶은 날.',
  '좋아하는 장면은 오래 바라보게 된다.',
  '오늘의 색은 조금 더 선명하게.',
  '작은 발견들이 하루를 완성한다.',
  '마음에 드는 곳을 만나면 잠시 멈춤.',
]

const allPosts = Array.from({ length: 30 }, (_, index) => {
  const featured = featuredPosts[index]
  if (featured) return featured
  const number = index + 1
  return {
    id: number,
    user: ['studio.mono', 'hanna.notes', 'seoul.walks', 'daily.palette'][index % 4],
    location: ['Seoul, South Korea', 'Busan, South Korea', 'Jeju, South Korea'][index % 3],
    image: `https://picsum.photos/seed/mori-feed-${number}/900/1125`,
    caption: captions[index % captions.length],
    time: `${number + 1}일 전`,
    likes: 80 + ((number * 37) % 420),
    avatar: `https://picsum.photos/seed/mori-avatar-${number}/100/100`,
  }
})

const starterOwnPosts = [
  { id: 101, user: 'your_name', location: 'My corner of Seoul', image: 'https://picsum.photos/seed/your-morning/600/600', caption: 'slow morning', likes: 0, avatar: profileImage, mine: true },
  { id: 102, user: 'your_name', location: 'My corner of Seoul', image: 'https://picsum.photos/seed/your-table/600/600', caption: 'a table for two', likes: 0, avatar: profileImage, mine: true },
  { id: 103, user: 'your_name', location: 'My corner of Seoul', image: 'https://picsum.photos/seed/your-evening/600/600', caption: 'evening light', likes: 0, avatar: profileImage, mine: true },
]

const readStorage = (key, fallback) => {
  try {
    const value = window.localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function PostComposer({ editingPost, onClose, onSave }) {
  const [caption, setCaption] = useState(editingPost?.caption || '')
  const [image, setImage] = useState(editingPost?.image || '')

  const handleImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImage(reader.result)
    reader.readAsDataURL(file)
  }

  const submit = (event) => {
    event.preventDefault()
    if (caption.trim() && image) onSave({ caption: caption.trim(), image })
  }

  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <form className="composer-modal" onSubmit={submit}>
      <div className="modal-heading"><h2>{editingPost ? '게시글 수정' : '새 게시물'}</h2><button type="button" className="plain-button" onClick={onClose} aria-label="닫기"><FiX /></button></div>
      <label className="upload-area">{image ? <img src={image} alt="업로드 미리보기" /> : <><FiUpload /><span>이미지 업로드</span><small>JPG, PNG 파일을 선택하세요</small></>}<input type="file" accept="image/*" onChange={handleImage} /></label>
      <textarea value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="사진에 대한 이야기를 남겨보세요..." aria-label="게시글 내용" />
      <button className="publish-button" type="submit" disabled={!caption.trim() || !image}>{editingPost ? '수정 완료' : '게시하기'}</button>
    </form>
  </div>
}

function ProfilePage({ liked, saved, ownPosts, onEdit, onDelete }) {
  const [tab, setTab] = useState('posts')
  const profilePosts = [...ownPosts, ...allPosts]
  const likedPosts = profilePosts.filter((post) => liked.includes(post.id))
  const savedPosts = profilePosts.filter((post) => saved.includes(post.id))
  const tabPosts = tab === 'liked' ? likedPosts : tab === 'saved' ? savedPosts : ownPosts
  const tabs = [['posts', FiGrid, '게시물'], ['liked', FiHeart, '좋아요'], ['saved', FiBookmark, '저장']]

  return (
    <main className="profile-page">
      <section className="profile-hero">
        <img className="profile-avatar" src={profileImage} alt="your_name 프로필" />
        <div className="profile-info">
          <div className="profile-title"><h1>your_name</h1><button className="edit-profile">프로필 편집</button></div>
          <div className="profile-stats"><strong>{ownPosts.length}<span>게시물</span></strong><strong>{liked.length}<span>좋아요</span></strong><strong>{saved.length}<span>저장</span></strong></div>
          <p><strong>vibe maker</strong><br />collecting small moments and soft light.</p>
        </div>
      </section>
      <div className="profile-tabs" role="tablist">
        {tabs.map(([key, IconComponent, label]) => <button className={tab === key ? 'active' : ''} onClick={() => setTab(key)} role="tab" aria-selected={tab === key} key={key}><IconComponent />{label}</button>)}
      </div>
      {tabPosts.length ? <div className="profile-grid">{tabPosts.map((post) => <div className="grid-item" key={post.id}><img src={post.image} alt={post.caption} /><span><FiHeart />{post.likes || 0}</span>{tab === 'posts' && <div className="grid-controls"><button onClick={() => onEdit(post)} aria-label="게시글 수정"><FiEdit2 /></button><button onClick={() => onDelete(post.id)} aria-label="게시글 삭제"><FiTrash2 /></button></div>}</div>)}</div> : <div className="empty-profile"><FiGrid /><strong>{tab === 'liked' ? '좋아요한 게시물이 없습니다' : tab === 'saved' ? '저장한 게시물이 없습니다' : '작성한 게시물이 없습니다'}</strong><span>{tab === 'posts' ? '새 게시물을 작성해보세요.' : '피드에서 마음에 드는 게시물을 모아보세요.'}</span></div>}
    </main>
  )
}

function App() {
  const [ownPosts, setOwnPosts] = useState(() => readStorage('mori-user-posts', starterOwnPosts))
  const [posts, setPosts] = useState(() => [...readStorage('mori-user-posts', starterOwnPosts), ...allPosts].slice(0, 6))
  const [loadedCount, setLoadedCount] = useState(6)
  const [isLoading, setIsLoading] = useState(false)
  const [saved, setSaved] = useState(() => readStorage('mori-saved-posts', []))
  const [liked, setLiked] = useState(() => readStorage('mori-liked-posts', []))
  const [comments, setComments] = useState(() => readStorage('mori-comments', {}))
  const [commentDrafts, setCommentDrafts] = useState({})
  const [following, setFollowing] = useState(false)
  const [activeNav, setActiveNav] = useState('home')
  const [darkMode, setDarkMode] = useState(() => readStorage('mori-dark-mode', false))
  const [searchQuery, setSearchQuery] = useState('')
  const [composerOpen, setComposerOpen] = useState(false)
  const [editingPost, setEditingPost] = useState(null)
  const loaderRef = useRef(null)

  useEffect(() => { window.localStorage.setItem('mori-saved-posts', JSON.stringify(saved)) }, [saved])
  useEffect(() => { window.localStorage.setItem('mori-liked-posts', JSON.stringify(liked)) }, [liked])
  useEffect(() => { window.localStorage.setItem('mori-comments', JSON.stringify(comments)) }, [comments])
  useEffect(() => { window.localStorage.setItem('mori-dark-mode', JSON.stringify(darkMode)) }, [darkMode])
  useEffect(() => { window.localStorage.setItem('mori-user-posts', JSON.stringify(ownPosts)) }, [ownPosts])

  const feedSource = [...ownPosts, ...allPosts]

  const loadMorePosts = () => {
    if (isLoading || loadedCount >= feedSource.length) return
    setIsLoading(true)
    window.setTimeout(() => {
      const nextCount = Math.min(loadedCount + 6, feedSource.length)
      setPosts(feedSource.slice(0, nextCount))
      setLoadedCount(nextCount)
      setIsLoading(false)
    }, 500)
  }

  useEffect(() => {
    const loader = loaderRef.current
    if (!loader) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMorePosts()
    }, { rootMargin: '500px' })
    observer.observe(loader)
    return () => observer.disconnect()
  })

  const toggleLike = (id) => {
    setLiked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  const toggleSaved = (id) => {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  const addComment = (id) => {
    const text = commentDrafts[id]?.trim()
    if (!text) return
    setComments((current) => ({ ...current, [id]: [...(current[id] || []), { id: Date.now(), user: 'your_name', text }] }))
    setCommentDrafts((current) => ({ ...current, [id]: '' }))
  }

  const savePost = ({ caption, image }) => {
    let nextOwnPosts
    if (editingPost) {
      nextOwnPosts = ownPosts.map((post) => post.id === editingPost.id ? { ...post, caption, image } : post)
    } else {
      nextOwnPosts = [{ id: `user-${Date.now()}`, user: 'your_name', location: 'My corner of Seoul', image, caption, time: '방금 전', likes: 0, avatar: profileImage, mine: true }, ...ownPosts]
    }
    setOwnPosts(nextOwnPosts)
    setComposerOpen(false)
    setEditingPost(null)
    setActiveNav('home')
    setLoadedCount(6)
    setPosts([...nextOwnPosts, ...allPosts].slice(0, 6))
  }

  const deletePost = (id) => {
    if (!window.confirm('이 게시글을 삭제할까요?')) return
    setOwnPosts((current) => current.filter((post) => post.id !== id))
    setPosts((current) => current.filter((post) => post.id !== id))
  }

  const filteredPosts = searchQuery.trim() ? feedSource.filter((post) => `${post.user} ${post.caption} ${post.location}`.toLowerCase().includes(searchQuery.trim().toLowerCase())) : posts

  return (
    <div className={`app-shell ${darkMode ? 'dark-mode' : ''}`}>
      <header className="topbar">
        <button className="brand" onClick={() => setActiveNav('home')} aria-label="홈으로 이동">
          <span className="brand-mark">m</span><span className="brand-word">mori</span>
        </button>
        <div className="topbar-actions">
          <label className="search" aria-label="검색"><FiSearch /><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="search" /></label>
          <button className="plain-button" onClick={() => { setEditingPost(null); setComposerOpen(true) }} aria-label="새 게시물 만들기"><FiPlusSquare /></button>
          <button className="plain-button" aria-label="메시지"><FiSend /></button>
          <button className="plain-button theme-toggle" onClick={() => setDarkMode((current) => !current)} aria-label={darkMode ? '라이트 모드' : '다크 모드'}>{darkMode ? <FiSun /> : <BsMoonStars />}</button>
          <button className="mini-profile" onClick={() => setActiveNav('profile')} aria-label="내 프로필"><img src={profileImage} alt="내 프로필" /></button>
        </div>
      </header>

      {activeNav === 'profile' ? <ProfilePage liked={liked} saved={saved} ownPosts={ownPosts} onEdit={(post) => { setEditingPost(post); setComposerOpen(true) }} onDelete={deletePost} /> : <main className="layout">
        <section className="feed" aria-label="피드">
          <div className="stories-panel">
            {stories.map((story) => (
              <button className="story" key={story.name} aria-label={`${story.name} 스토리 보기`}>
                <span className={`story-ring ${story.own ? 'own' : ''}`}><img src={story.image} alt="" /></span>
                <span>{story.name}</span>
              </button>
            ))}
          </div>

          {filteredPosts.map((post) => (
            <article className="post" key={post.id}>
              <div className="post-header">
                <div className="user-line"><img className="avatar" src={post.avatar} alt="" /><div><strong>{post.user}</strong><span>{post.location}</span></div></div>
                <button className="plain-button more" onClick={() => { if (post.mine) { setEditingPost(post); setComposerOpen(true) } }} aria-label="더 보기"><FiMoreHorizontal /></button>
              </div>
              <img className="post-image" src={post.image} alt={`${post.user}의 게시물`} />
              <div className="post-body">
                <div className="post-actions">
                  <div>
                    <button className={`plain-button action ${liked.includes(post.id) ? 'liked' : ''}`} onClick={() => toggleLike(post.id)} aria-label="좋아요"><FiHeart /></button>
                    <button className="plain-button action" aria-label="댓글"><FiMessageCircle /></button>
                    <button className="plain-button action" aria-label="공유"><FiSend /></button>
                  </div>
                  <button className={`plain-button action ${saved.includes(post.id) ? 'saved' : ''}`} onClick={() => toggleSaved(post.id)} aria-label="저장"><FiBookmark /></button>
                </div>
                <strong className="likes">좋아요 {(post.likes + (liked.includes(post.id) ? 1 : 0)).toLocaleString()}개</strong>
                <p><strong>{post.user}</strong> {post.caption}</p>
                {(comments[post.id] || []).map((comment) => <p className="comment" key={comment.id}><strong>{comment.user}</strong> {comment.text}</p>)}
                <button className="comments">댓글 {(comments[post.id] || []).length + 12}개 모두 보기</button>
                <form className="comment-form" onSubmit={(event) => { event.preventDefault(); addComment(post.id) }}>
                  <input value={commentDrafts[post.id] || ''} onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))} placeholder="댓글 달기..." aria-label="댓글 입력" />
                  <button type="submit" disabled={!commentDrafts[post.id]?.trim()}>게시</button>
                </form>
                <div className="post-time">{post.time}</div>
              </div>
            </article>
          ))}
          <div className="feed-status" ref={loaderRef} aria-live="polite">
            {searchQuery.trim() ? `${filteredPosts.length}개의 게시물` : isLoading ? '로딩 중...' : loadedCount >= feedSource.length ? '모든 게시물을 확인했습니다.' : '스크롤하여 더 보기'}
          </div>
        </section>

        <aside className="sidebar">
          <div className="profile-row"><img className="avatar large" src={profileImage} alt="내 프로필" /><div><strong>your_name</strong><span>vibe maker</span></div><button className="switch">전환</button></div>
          <div className="suggestion-heading"><strong>회원님을 위한 추천</strong><button>모두 보기</button></div>
          {[['studio.mono', '새로운 계정', 'https://picsum.photos/seed/studio/80/80'], ['hanna.notes', '회원님이 팔로우합니다', 'https://picsum.photos/seed/hanna/80/80'], ['daily.palette', '인기 계정', 'https://picsum.photos/seed/palette/80/80']].map(([name, reason, image]) => (
            <div className="profile-row compact" key={name}><img className="avatar" src={image} alt="" /><div><strong>{name}</strong><span>{reason}</span></div><button className="follow" onClick={() => setFollowing(!following)}>{following ? '팔로잉' : '팔로우'}</button></div>
          ))}
          <footer className="footer-note">소개 · 도움말 · 홍보 · 채용 · 개인정보처리방침<br />© 2025 MORI FROM SEOUL</footer>
        </aside>
      </main>}

      <nav className="bottom-nav" aria-label="주 메뉴">
          {[['home', FiHome, '홈'], ['explore', FiCompass, '탐색'], ['create', FiPlusSquare, '만들기'], ['activity', FiHeart, '활동'], ['profile', FiUser, '프로필']].map(([key, IconComponent, label]) => <button className={activeNav === key ? 'active' : ''} onClick={() => key === 'create' ? setComposerOpen(true) : setActiveNav(key)} key={key} aria-label={label}><IconComponent /></button>)}
      </nav>
        {composerOpen && <PostComposer editingPost={editingPost} onClose={() => { setComposerOpen(false); setEditingPost(null) }} onSave={savePost} />}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)