import { useState, useEffect, useCallback } from 'react';
import { apiService, type ServerConfig } from './services/api';
import { ServerForm } from './components/ServerForm';
import { ServerList } from './components/ServerList';
import './App.css';

function App() {
  const [servers, setServers] = useState<ServerConfig[]>([]);
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<ServerConfig | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fetchServers = useCallback(async () => {
    try {
      const list = await apiService.getServers();
      setServers(list);
      const statusMap: Record<string, string> = {};
      await Promise.all(
        list.map(async (s) => {
          if (!s.id) return;
          try {
            const res = await apiService.getServerStatus(s.id) as { status?: string };
            statusMap[s.id] = res.status ?? 'created';
          } catch {
            statusMap[s.id] = 'created';
          }
        })
      );
      setStatuses(statusMap);
    } catch (e) {
      setMessage({ type: 'err', text: e instanceof Error ? e.message : 'Failed to load servers' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const handleCreate = async (server: Omit<ServerConfig, 'id'>) => {
    setMessage(null);
    try {
      await apiService.createServer(server);
      setMessage({ type: 'ok', text: 'Server created' });
      setShowCreate(false);
      await fetchServers();
    } catch (e) {
      setMessage({ type: 'err', text: e instanceof Error ? e.message : 'Create failed' });
    }
  };

  const handleUpdate = async (server: Omit<ServerConfig, 'id'>) => {
    if (!editing?.id) return;
    setMessage(null);
    try {
      await apiService.updateServer(editing.id, { ...server, id: editing.id });
      setMessage({ type: 'ok', text: 'Server updated' });
      setEditing(null);
      await fetchServers();
    } catch (e) {
      setMessage({ type: 'err', text: e instanceof Error ? e.message : 'Update failed' });
    }
  };

  const showForm = showCreate || editing;
  const isEdit = !!editing;

  return (
    <div className="App">
      <header className="App-header">
        <h1>MCP Server Manager</h1>
        <p>Manage and deploy MCP servers to Kubernetes</p>
      </header>
      <main>
        {message && (
          <div className={`message message-${message.type}`}>
            {message.text}
          </div>
        )}
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="btn-primary btn-new"
          >
            + New Server
          </button>
        )}
        {showForm && (
          <section className="form-section">
            <h2>{isEdit ? 'Edit Server' : 'New Server'}</h2>
            <ServerForm
              initial={isEdit ? editing : undefined}
              onSubmit={isEdit ? handleUpdate : handleCreate}
              onCancel={() => {
                setShowCreate(false);
                setEditing(null);
              }}
              submitLabel={isEdit ? 'Update Server' : 'Create Server'}
            />
          </section>
        )}
        <section className="list-section">
          <h2>Servers</h2>
          {loading ? (
            <p className="loading">Loading…</p>
          ) : (
            <ServerList
              servers={servers}
              statuses={statuses}
              onRefresh={fetchServers}
              onEdit={setEditing}
              onDelete={() => {}}
              onDeploy={() => {}}
              onUndeploy={() => {}}
            />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
