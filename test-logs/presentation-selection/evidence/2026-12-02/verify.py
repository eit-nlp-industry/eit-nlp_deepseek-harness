"""Verify archived runtime and review files without extracting or executing them."""
from collections import Counter
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import json


def verify(root):
    """Check archive bytes, all payload hashes, and required evidence counts."""
    manifest = json.loads((root / 'manifest.json').read_text(encoding='utf8'))
    records = manifest['files']
    for archive in manifest['archives']:
        path = root / archive['path']
        raw = path.read_bytes()
        assert len(raw) == archive['bytes'], path.name
        assert sha256(raw).hexdigest() == archive['sha256'], path.name
        expected = {x['path']: x for x in records if x['archive'] == path.name}
        with ZipFile(path) as z:
            assert len(z.namelist()) == len(set(z.namelist())) == archive['files']
            assert set(z.namelist()) == set(expected), path.name
            for name, item in expected.items():
                data = z.read(name)
                assert len(data) == item['bytes'], name
                assert sha256(data).hexdigest() == item['sha256'], name
    runtime = [x for x in records if x['archive'] == 'extension-E01-E10-runtime.zip']
    raw_logs = [x for x in runtime if x['path'].endswith('/session.jsonl')]
    workbooks = manifest['human_review']['original_workbooks_records']
    assert len(raw_logs) == manifest['runtime']['actual_sessions'] == 45
    assert len(workbooks) == manifest['human_review']['original_workbooks'] == 5
    assert len({x['review_id'] for x in workbooks}) == 5
    assert len({x['sha256'] for x in workbooks}) == 5
    with ZipFile(root / 'extension-E01-E10-runtime.zip') as z:
        prefix = 'extension-E01-E10/'
        scores = json.loads(z.read(prefix + 'scores.json'))
        runs = json.loads(z.read(prefix + 'actual-runs-index.json'))
        assert len(scores) == 40 and len(runs) == 45
        assert len({x['session_id'] for x in runs}) == 45
        assert Counter(x['status'] for x in runs) == {
            'completed_reviewed': 40, 'excluded_environment_preflight': 5}
        for score in scores:
            run = prefix + 'runs/' + score['run_id'] + '/'
            for suffix in ['session.jsonl', 'session.jsonl.zstd', 'input.txt',
                           'operator.json', 'initial-visible.json', 'render-results.json',
                           'final.dom.txt', 'final.jpg', 'evaluation-log.json']:
                assert run + suffix in z.namelist(), run + suffix
        for case in {x['case_id'] for x in scores}:
            for arm in ['A', 'B']:
                assert sorted(x['repeat'] for x in scores
                              if x['case_id'] == case and x['arm'] == arm) == [1, 2]
        screenshots = sum(1 for x in runtime if '/runs/' in x['path']
                          and x['path'].endswith('.jpg'))
        assert screenshots == manifest['runtime']['all_runtime_screenshots']
    with ZipFile(root / 'human-review-originals.zip') as z:
        for item in workbooks:
            data = z.read(item['path'])
            assert len(data) == item['bytes']
            assert sha256(data).hexdigest() == item['sha256']
    print(json.dumps({'archives': len(manifest['archives']),
                      'payload_files': len(records), 'formal_runs': 40,
                      'excluded_attempts': 5, 'raw_sessions': len(raw_logs),
                      'runtime_screenshots': screenshots,
                      'original_workbooks': len(workbooks),
                      'all_hashes_match': True}, ensure_ascii=False))


if __name__ == '__main__':
    verify(Path(__file__).resolve().parent)
