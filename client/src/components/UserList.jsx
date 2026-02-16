import './UserList.css';

export default function UserList({ users, currentUser }) {
  return (
    <div className="user-list">
      <div className="user-list-header">
        <h3>在线用户 ({users.length})</h3>
      </div>

      <div className="user-list-content">
        {users.map((user) => (
          <div
            key={user.id}
            className={`user-item ${user.id === currentUser?.id ? 'current' : ''}`}
          >
            <div className="user-avatar">{user.nickname[0].toUpperCase()}</div>
            <div className="user-info">
              <div className="user-nickname">
                {user.nickname}
                {user.id === currentUser?.id && <span className="you-label">（你）</span>}
              </div>
              <div className="user-status">
                <span className="status-dot"></span>
                在线
              </div>
            </div>
          </div>
        ))}

        {users.length === 0 && (
          <div className="no-users">暂无在线用户</div>
        )}
      </div>
    </div>
  );
}
