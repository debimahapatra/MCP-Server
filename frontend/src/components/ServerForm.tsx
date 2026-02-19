import { useState } from 'react';
import type { ServerConfig } from '../services/api';

const SERVER_TYPES = ['stdio', 'sse', 'websocket', 'http'] as const;

interface ServerFormProps {
  initial?: Partial<ServerConfig>;
  onSubmit: (server: Omit<ServerConfig, 'id'>) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

const emptyEnv = { key: '', value: '', isSecret: false };

export function ServerForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = 'Create Server',
}: ServerFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [serverType, setServerType] = useState<ServerConfig['serverType']>(
    initial?.serverType ?? 'stdio'
  );
  const [command, setCommand] = useState(initial?.command ?? '');
  const [arguments_, setArguments] = useState<string[]>(
    initial?.arguments?.length ? initial.arguments : ['']
  );
  const [environmentVariables, setEnvironmentVariables] = useState<{ key: string; value: string; isSecret?: boolean }[]>(
    initial?.environmentVariables?.length ? initial.environmentVariables : [emptyEnv]
  );
  const [error, setError] = useState('');

  const addArgument = () => setArguments((a) => [...a, '']);
  const removeArgument = (i: number) =>
    setArguments((a) => (a.length > 1 ? a.filter((_, j) => j !== i) : a));
  const setArgument = (i: number, v: string) =>
    setArguments((a) => {
      const next = [...a];
      next[i] = v;
      return next;
    });

  const addEnv = () => setEnvironmentVariables((e) => [...e, { ...emptyEnv }]);
  const removeEnv = (i: number) =>
    setEnvironmentVariables((e) =>
      e.length > 1 ? e.filter((_, j) => j !== i) : e
    );
  const setEnv = (
    i: number,
    field: 'key' | 'value' | 'isSecret',
    value: string | boolean
  ) =>
    setEnvironmentVariables((e) => {
      const next = [...e];
      next[i] = { ...next[i], [field]: value };
      return next;
    });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmedName = name.trim();
    const trimmedCommand = command.trim();
    if (!trimmedName) {
      setError('Server name is required');
      return;
    }
    if (!trimmedCommand) {
      setError('Command is required');
      return;
    }
    const args = arguments_.map((a) => a.trim()).filter(Boolean);
    const envVars = environmentVariables
      .map(({ key, value, isSecret }) => ({
        key: key.trim(),
        value: value.trim(),
        isSecret: !!isSecret,
      }))
      .filter((e) => e.key);

    onSubmit({
      name: trimmedName,
      description: description.trim() || undefined,
      serverType,
      command: trimmedCommand,
      arguments: args,
      environmentVariables: envVars,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="server-form">
      {error && <div className="form-error">{error}</div>}
      <div className="form-group">
        <label>Server Name *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. my-mcp-server"
        />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
          rows={2}
        />
      </div>
      <div className="form-group">
        <label>Server Type</label>
        <select
          value={serverType}
          onChange={(e) => setServerType(e.target.value as ServerConfig['serverType'])}
        >
          {SERVER_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Command *</label>
        <input
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="e.g. node"
        />
      </div>
      <div className="form-group">
        <label>Arguments</label>
        <div className="array-inputs">
          {arguments_.map((arg, i) => (
            <div key={i} className="array-row">
              <input
                type="text"
                value={arg}
                onChange={(e) => setArgument(i, e.target.value)}
                placeholder="e.g. server.js"
              />
              <button type="button" onClick={() => removeArgument(i)} className="btn-remove">
                Remove
              </button>
            </div>
          ))}
          <button type="button" onClick={addArgument} className="btn-add">
            + Add argument
          </button>
        </div>
      </div>
      <div className="form-group">
        <label>Environment Variables</label>
        <div className="array-inputs">
          {environmentVariables.map((env, i) => (
            <div key={i} className="env-row">
              <input
                type="text"
                value={env.key}
                onChange={(e) => setEnv(i, 'key', e.target.value)}
                placeholder="Key"
              />
              <input
                type={env.isSecret ? 'password' : 'text'}
                value={env.value}
                onChange={(e) => setEnv(i, 'value', e.target.value)}
                placeholder="Value"
              />
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={!!env.isSecret}
                  onChange={(e) => setEnv(i, 'isSecret', e.target.checked)}
                />
                Secret
              </label>
              <button type="button" onClick={() => removeEnv(i)} className="btn-remove">
                Remove
              </button>
            </div>
          ))}
          <button type="button" onClick={addEnv} className="btn-add">
            + Add variable
          </button>
        </div>
      </div>
      <div className="form-actions">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
