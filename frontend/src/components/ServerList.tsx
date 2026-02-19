import { useState, useEffect } from 'react';
import { apiService, type ServerConfig } from '../services/api';

interface ServerListProps {
  servers: ServerConfig[];
  statuses: Record<string, string>;
  onRefresh: () => void;
  onEdit: (server: ServerConfig) => void;
  onDelete: (id: string) => void;
  onDeploy: (id: string) => void;
  onUndeploy: (id: string) => void;
}

export function ServerList({
  servers,
  statuses,
  onRefresh,
  onEdit,
  onDelete,
  onDeploy,
  onUndeploy,
}: ServerListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deployingId, setDeployingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this server configuration?')) return;
    setDeletingId(id);
    try {
      await apiService.deleteServer(id);
      onRefresh();
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeploy = async (id: string) => {
    setDeployingId(id);
    try {
      await apiService.deployServer(id);
      onRefresh();
    } finally {
      setDeployingId(null);
    }
  };

  const handleUndeploy = async (id: string) => {
    try {
      await apiService.undeployServer(id);
      onRefresh();
    } finally {}
  };

  if (servers.length === 0) {
    return (
      <div className="server-list-empty">
        <p>No servers yet. Create one using the form above.</p>
      </div>
    );
  }

  return (
    <div className="server-list">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Command</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {servers.map((s) => {
            const id = s.id!;
            const status = statuses[id] ?? 'created';
            const isDeploying = deployingId === id;
            const isDeleting = deletingId === id;
            return (
              <tr key={id}>
                <td>
                  <strong>{s.name}</strong>
                  {s.description && (
                    <div className="cell-desc">{s.description}</div>
                  )}
                </td>
                <td>{s.serverType}</td>
                <td>
                  <code>{s.command}</code>
                  {s.arguments?.length ? ` ${s.arguments.join(' ')}` : ''}
                </td>
                <td>
                  <span className={`status-badge status-${status}`}>{status}</span>
                </td>
                <td className="actions">
                  <button
                    type="button"
                    onClick={() => onEdit(s)}
                    className="btn-sm btn-edit"
                  >
                    Edit
                  </button>
                  {status === 'created' || status === 'stopped' || status === 'failed' || status === 'unknown' || status === 'pending' ? (
                    <button
                      type="button"
                      onClick={() => handleDeploy(id)}
                      disabled={isDeploying}
                      className="btn-sm btn-deploy"
                    >
                      {isDeploying ? 'Deploying…' : 'Deploy'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleUndeploy(id)}
                      className="btn-sm btn-undeploy"
                    >
                      Undeploy
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(id)}
                    disabled={isDeleting}
                    className="btn-sm btn-delete"
                  >
                    {isDeleting ? '…' : 'Delete'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
