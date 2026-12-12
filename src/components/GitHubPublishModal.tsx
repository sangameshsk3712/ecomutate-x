import { useState } from 'react';
import { Github, Upload, Key, CheckCircle2, AlertCircle, ExternalLink, Download, Copy, Check, X } from 'lucide-react';

interface GitHubPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GitHubPublishModal = ({ isOpen, onClose }: GitHubPublishModalProps) => {
  const [repoOwner, setRepoOwner] = useState<string>('');
  const [repoName, setRepoName] = useState<string>('ecomutate-x');
  const [isPrivate, setIsPrivate] = useState<boolean>(false);
  const [token, setToken] = useState<string>('');
  const [isPushing, setIsPushing] = useState<boolean>(false);
  const [pushResult, setPushResult] = useState<{ success: boolean; message: string; repoUrl?: string } | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);

  if (!isOpen) return null;

  const displayOwner = repoOwner.trim() || 'your-github-username';
  const displayRepo = repoName.trim() || 'ecomutate-x';
  const repoUrl = `https://github.com/${displayOwner}/${displayRepo}`;

  const handlePush = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    setIsPushing(true);
    setPushResult(null);

    try {
      const res = await fetch('/api/github-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: token.trim(),
          repoOwner: repoOwner.trim(),
          repoName: displayRepo,
          isPrivate,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPushResult({ success: true, message: data.message, repoUrl: data.repoUrl });
      } else {
        setPushResult({
          success: false,
          message: data.error || 'Failed to push. Verify token permissions (repo scope required).',
        });
      }
    } catch (err: any) {
      setPushResult({ success: false, message: err.message || 'Network error while attempting GitHub push.' });
    } finally {
      setIsPushing(false);
    }
  };

  const manualCommands = `git remote add origin https://github.com/${displayOwner}/${displayRepo}.git
git branch -M main
git push -u origin main`;

  const copyCommands = () => {
    navigator.clipboard.writeText(manualCommands);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-white">
              <Github className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Publish EcoMutate-X to GitHub</h3>
              <p className="text-xs text-slate-400 font-mono">
                {displayOwner} / {displayRepo}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handlePush} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium block">
                GitHub Username (optional — auto-detected from token)
              </label>
              <input
                type="text"
                value={repoOwner}
                onChange={(e) => setRepoOwner(e.target.value)}
                placeholder="e.g., shivkumar-khatge"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium block">Repository Name</label>
              <input
                type="text"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                placeholder="ecomutate-x"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="text-slate-200 font-semibold flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-cyan-400" />
                GitHub Personal Access Token (PAT):
              </span>
              <a
                href="https://github.com/settings/tokens/new?scopes=repo&description=EcoMutate-X-Push"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:underline flex items-center gap-1 font-normal text-[11px]"
              >
                <span>Generate Token (repo scope)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </label>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste token (ghp_... or github_pat_...)"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-cyan-500"
            />
            <span>Create as private repository if it does not exist yet</span>
          </label>

          <button
            type="submit"
            disabled={isPushing || !token.trim()}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium text-xs py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isPushing ? 'Creating repo & pushing...' : `Push EcoMutate-X to GitHub (${displayRepo})`}</span>
          </button>
        </form>

        {pushResult && (
          <div className={`p-4 rounded-xl border text-xs space-y-1.5 ${pushResult.success ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/40 border-rose-500/40 text-rose-200'}`}>
            <div className="flex items-center gap-2 font-bold">
              {pushResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-rose-400" />}
              <span>{pushResult.success ? 'Published to GitHub' : 'Push Failed'}</span>
            </div>
            <p>{pushResult.message}</p>
            {pushResult.repoUrl && (
              <a
                href={pushResult.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-cyan-300 hover:underline font-mono pt-1"
              >
                <span>Open {pushResult.repoUrl}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-slate-800 space-y-3 text-xs">
          <span className="font-semibold text-slate-300 block">Alternative Download &amp; CLI Options:</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <a href="/api/download-zip" download="ecomutate-x-project.zip" className="p-3 bg-slate-950/80 border border-slate-800 hover:border-cyan-500 rounded-lg flex items-center gap-2">
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-medium text-white">Project (.ZIP)</span>
            </a>
            <a href="/api/download-bundle" download="ecomutate-x.bundle" className="p-3 bg-slate-950/80 border border-slate-800 hover:border-cyan-500 rounded-lg flex items-center gap-2">
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-medium text-white">Git Bundle</span>
            </a>
            <button type="button" onClick={copyCommands} className="p-3 bg-slate-950/80 border border-slate-800 hover:border-cyan-500 rounded-lg flex items-center gap-2 text-left">
              {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
              <span className="font-medium text-white">{copiedCmd ? 'Copied' : 'Copy Git CLI'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
