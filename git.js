/* A single-file repository model. No commands are sent to a shell. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const initial = '# Git practice\n';
  const edited = '# Git practice\n\nI am learning to track changes.\n';
  let working = edited;
  let index = initial;
  let commits = [];
  let step = 0;
  let transcript = [];
  const guide = [
    ['Inspect the edit', 'One commit already exists. The working file has a new paragraph. Run git status, then git diff, to see the unstaged change.'],
    ['Capture a staged snapshot', 'Run git add README.md. The staging area now matches the working file. Use git diff --staged to see what the next commit would record.'],
    ['Edit after staging', 'Add another line in the working file above. The staged snapshot stays the same. Run git status to see both staged and unstaged changes.'],
    ['Commit the staged version', 'Run git commit -m "Update project introduction". Only the staged contents enter the new commit. The newer working edit stays outside it.'],
    ['Check what remains', 'Use git diff and git log --oneline to inspect the result. Stage and commit your remaining edit, or try unstage and restore commands from the supported list.']
  ];
  const head = () => commits[commits.length - 1];
  const staged = () => index !== head().content;
  const unstaged = () => working !== index;
  const normalize = text => text.replace(/\r\n?/g, '\n');

  function render() {
    byId('work-state').textContent = unstaged() ? 'Unstaged edit' : 'Matches index';
    byId('index-state').textContent = staged() ? 'Ready to commit' : 'Matches HEAD';
    byId('head-state').textContent = head().id;
    byId('index-file').textContent = index;
    byId('head-file').textContent = head().content;
    byId('head-message').textContent = head().message;
    byId('guide-position').textContent = `Practice step ${step + 1} of ${guide.length}`;
    byId('guide-heading').textContent = guide[step][0];
    byId('guide-description').textContent = guide[step][1];
    byId('guide-back').disabled = step === 0;
    byId('guide-next').disabled = step === guide.length - 1;
  }

  function appendOutput(command, output, feedback) {
    transcript.push(`$ ${command}\n${output || '(no differences)'}`);
    transcript = transcript.slice(-24);
    byId('terminal-text').textContent = transcript.join('\n\n');
    const terminal = byId('terminal-output');
    terminal.scrollTop = terminal.scrollHeight;
    byId('command-feedback').textContent = feedback;
    render();
  }

  function diff(before, after) {
    if (before === after) return '';
    const lines = text => text === '' ? [] : text.replace(/\n$/, '').split('\n');
    const oldLines = lines(before), newLines = lines(after);
    // A whole-file hunk keeps the one-file exercise easy to inspect.
    const oldCount = oldLines.length, newCount = newLines.length;
    const removed = oldLines.map((line, i) => '-' + line + (i === oldCount - 1 && !before.endsWith('\n') ? '\n\\ No newline at end of file' : ''));
    const added = newLines.map((line, i) => '+' + line + (i === newCount - 1 && !after.endsWith('\n') ? '\n\\ No newline at end of file' : ''));
    return ['diff --git a/README.md b/README.md', '--- a/README.md', '+++ b/README.md', `@@ -${oldCount ? 1 : 0},${oldCount} +${newCount ? 1 : 0},${newCount} @@`, ...removed, ...added].join('\n');
  }

  function status(short) {
    if (short) return staged() || unstaged() ? `${staged() ? 'M' : ' '}${unstaged() ? 'M' : ' '} README.md` : '';
    const lines = ['On branch main'];
    if (staged()) lines.push('\nChanges to be committed:\n  modified: README.md');
    if (unstaged()) lines.push('\nChanges not staged for commit:\n  modified: README.md');
    if (!staged() && !unstaged()) lines.push('nothing to commit, working tree clean');
    return lines.join('\n');
  }

  function run(raw) {
    const command = raw.trim();
    if (!command) return;
    let output = '', feedback = '';
    const commit = command.match(/^git\s+commit\s+-m\s+(?:"([^"\r\n]+)"|'([^'\r\n]+)')$/);
    if (/^git\s+status(?:\s+--short)?$/.test(command)) {
      output = status(command.endsWith('--short'));
      if (!output) output = '(working tree clean)';
      feedback = staged() && unstaged() ? 'The staged and working versions both differ. A commit would save only the staged version.' : staged() ? 'The change is staged and ready to commit.' : unstaged() ? 'The working file has changes that are not staged.' : 'All three versions match.';
    } else if (/^git\s+add\s+(?:README\.md|\.)$/.test(command)) {
      index = working;
      output = '(completed with no output)';
      feedback = staged() ? 'The current working contents were copied to the staging area.' : 'The index now matches the working file and HEAD. There is no staged change.';
    } else if (/^git\s+diff(?:\s+(?:--staged|HEAD))?$/.test(command)) {
      const target = command.endsWith('--staged') ? 'staged' : command.endsWith('HEAD') ? 'HEAD' : 'working';
      output = target === 'staged' ? diff(head().content, index) : target === 'HEAD' ? diff(head().content, working) : diff(index, working);
      feedback = `Compared ${target === 'staged' ? 'the staging area with HEAD' : target === 'HEAD' ? 'the working file with HEAD' : 'the working file with the staging area'}.`;
    } else if (commit) {
      if (!staged()) {
        output = status(false);
        feedback = 'No staged change to commit. Run git add README.md after editing the file.';
      } else if (!(commit[1] || commit[2]).trim()) {
        output = 'Aborting commit due to empty commit message.';
        feedback = 'Use a message that describes the change.';
      } else {
        const previous = head();
        commits.push({ id: (0xb000000 + commits.length).toString(16), message: commit[1] || commit[2], content: index });
        output = `[main ${head().id}] ${head().message}\n` + diff(previous.content, head().content);
        feedback = unstaged() ? 'Committed the staged snapshot. Your newer working edit is still unstaged.' : 'Committed the staged snapshot. All three versions now match.';
      }
    } else if (/^git\s+log\s+--oneline$/.test(command)) {
      output = [...commits].reverse().map((item, i) => `${item.id}${i === 0 ? ' (HEAD -> main)' : ''} ${item.message}`).join('\n');
      feedback = `${commits.length} practice ${commits.length === 1 ? 'commit' : 'commits'} in local history.`;
    } else if (/^git\s+show\s+HEAD$/.test(command)) {
      output = `commit ${head().id}\n\n    ${head().message}\n\n` + diff(commits.length > 1 ? commits[commits.length - 2].content : '', head().content);
      feedback = 'Showing the latest practice commit and its file change.';
    } else if (/^git\s+restore\s+--staged\s+README\.md$/.test(command)) {
      index = head().content;
      output = '(completed with no output)';
      feedback = 'The index now matches HEAD. Your working file was kept as it was.';
    } else if (/^git\s+restore\s+README\.md$/.test(command)) {
      working = index;
      byId('work-file').value = working;
      output = '(completed with no output)';
      feedback = 'The working file was replaced with the staged version.';
    } else {
      output = 'This practice repository does not support that command.';
      feedback = 'Use one of the shortcut buttons or check the supported commands list. Commit messages need straight single or double quotes.';
    }
    appendOutput(command, output, feedback);
  }

  function reset() {
    working = edited;
    index = initial;
    commits = [{ id: 'a1b2c3d', message: 'Create practice README', content: initial }];
    step = 0;
    transcript = [];
    byId('work-file').value = working;
    byId('git-command').value = 'git status';
    appendOutput('git status', status(false), 'The example starts with one commit and one unstaged edit. Try staging the working file.');
  }

  byId('git-practice').hidden = false;
  byId('work-file').addEventListener('input', event => {
    working = normalize(event.target.value);
    render();
  });
  byId('command-form').addEventListener('submit', event => {
    event.preventDefault();
    run(byId('git-command').value);
  });
  document.querySelectorAll('[data-run]').forEach(button => button.addEventListener('click', () => {
    byId('git-command').value = button.dataset.run;
    run(button.dataset.run);
  }));
  byId('guide-back').addEventListener('click', () => { if (step > 0) { step--; render(); } });
  byId('guide-next').addEventListener('click', () => { if (step < guide.length - 1) { step++; render(); } });
  byId('practice-reset').addEventListener('click', reset);
  reset();

  async function copyText(button, value) {
    const previous = button.textContent;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const field = document.createElement('textarea');
        field.value = value;
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.append(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        button.focus({ preventScroll: true });
        if (!copied) throw new Error('Copy unavailable');
      }
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select text';
    }
    clearTimeout(button.copyTimer);
    button.copyTimer = setTimeout(() => { button.textContent = previous === 'Copy' ? previous : 'Copy'; }, 1800);
  }
  document.querySelectorAll('.git-code .copy-button').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => copyText(button, button.parentElement.querySelector('code').textContent));
  });
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => copyText(button, button.dataset.copy));
  });
  const rows = [...document.querySelectorAll('.git-reference tbody tr')];
  byId('reference-filters').hidden = false;
  function filterCommands() {
    const query = byId('command-search').value.trim().toLowerCase();
    const category = byId('command-category').value;
    let count = 0;
    rows.forEach(row => {
      const searchable = [...row.querySelectorAll('td')].slice(0, 2).map(cell => cell.textContent).join(' ').toLowerCase();
      row.hidden = !searchable.includes(query) || (category !== '' && row.dataset.category !== category);
      if (!row.hidden) count++;
    });
    byId('reference-count').textContent = `${count} of ${rows.length} command forms`;
    byId('reference-empty').hidden = count !== 0;
  }
  byId('command-search').addEventListener('input', filterCommands);
  byId('command-category').addEventListener('change', filterCommands);
  filterCommands();
})();
