"""Verify one complete HW04 browser matrix against the source cases and real reports."""

import argparse
import base64
import io
import json
import os
import re
import zipfile
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path


BROWSERS = ('chromium', 'firefox', 'webkit')
CASE_ID = re.compile(r'[A-Z]+-FR\d{2}-[A-Z]+-\d{3}')
SOURCE_CASE = re.compile(r'^\|\s*(' + CASE_ID.pattern + r')\s*\|', re.MULTILINE)
HTML_DATA = re.compile(r'data:application/zip;base64,([A-Za-z0-9+/=]+)')
RUN_STAMP = re.compile(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def case_ids(value):
    if isinstance(value, list):
        for item in value:
            yield from case_ids(item)
    elif isinstance(value, dict):
        if isinstance(value.get('id'), str) and 'title' in value:
            yield value['id']
        for child in value.values():
            yield from case_ids(child)


def source_ids(args):
    ids = list(case_ids(json.loads(args.cases.read_text(encoding='utf-8-sig'))))
    require(len(set(ids)) >= 12, 'HW04 requires at least 12 distinct case IDs.')
    require(len(ids) == len(set(ids)), 'The JSON fixture contains duplicate IDs.')
    feature = args.feature.upper().replace('-', '')
    require(all(CASE_ID.fullmatch(i) and i.split('-')[1] == feature for i in ids),
            f'The JSON fixture contains an invalid ID or an ID outside {args.feature}.')
    source = set(SOURCE_CASE.findall(args.hw02.read_text(encoding='utf-8-sig')))
    missing = set(ids) - source
    require(not missing, f'HW02 does not contain these IDs in its case tables: {sorted(missing)}')
    return ids


def read_html_report(path):
    match = HTML_DATA.search(path.read_text(encoding='utf-8'))
    require(match is not None, f'Playwright HTML data is missing: {path}')
    with zipfile.ZipFile(io.BytesIO(base64.b64decode(match[1], validate=True))) as archive:
        return json.loads(archive.read('report.json'))


def select_report(root, browser, since):
    selected = []
    for path in (root / browser).glob('*/index.html'):
        try:
            run_at = datetime.strptime(path.parent.name, '%Y-%m-%dT%H-%M-%S-%fZ').replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        if run_at >= since:
            selected.append(path)
    require(len(selected) == 1, f'{browser}: expected one HTML since {since.isoformat()}, found {len(selected)}.')
    return selected[0]


def specs(suite):
    yield from suite.get('specs', [])
    for child in suite.get('suites', []):
        yield from specs(child)


def results_by_id(raw, browser, ids):
    report = json.loads(raw.read_text(encoding='utf-8'))
    require(not report.get('errors'), f'{browser}: Playwright reported a runner error.')
    results = {}
    for suite in report['suites']:
        for spec in specs(suite):
            case_id = spec['title'].split()[0]
            tests = spec['tests']
            require(case_id not in results and len(tests) == 1, f'{browser}: duplicate or ambiguous case {case_id}.')
            test = tests[0]
            require(test['projectName'] == browser, f'{browser}: unexpected project for {case_id}.')
            require(test.get('expectedStatus') == 'passed' and len(test['results']) == 1,
                    f'{browser}: expected one normal test execution for {case_id}.')
            status = test['results'][0]['status']
            require(status in {'passed', 'failed'}, f'{browser}: {case_id} did not complete ({status}).')
            results[case_id] = status

    available = set(results)
    expected = set(ids)
    require(available == expected, f'{browser}: missing {sorted(expected - available)}, extra {sorted(available - expected)}.')
    counts = Counter(results.values())
    stats = report['stats']
    require(stats['expected'] == counts['passed'] and stats['unexpected'] == counts['failed']
            and stats['skipped'] == 0 and stats['flaky'] == 0,
            f'{browser}: case results do not agree with the JSON summary.')
    return results, counts


def verify_matrix(args, ids, since):
    root = Path('test-results/smoke' if args.smoke else 'evidence/html') / args.feature
    runs = {}
    for browser in BROWSERS:
        html = select_report(root, browser, since)
        raw = Path('test-results') / args.feature / browser / (html.parent.name + '.json')
        results, counts = results_by_id(raw, browser, ids)
        report = read_html_report(html)
        stamp = report['metadata']['runAt']
        require(RUN_STAMP.fullmatch(stamp) and re.sub(r'[:.]', '-', stamp) == html.parent.name,
                f'{browser}: ISO timestamp does not match the run directory.')
        run_by = f'Run by: {args.student_id}'
        title = f'HW04 {args.feature.upper()} | {run_by} | {stamp}'
        require(report['metadata']['runBy'] == run_by and report['options']['title'] == title,
                f'{browser}: HTML title or student metadata does not match.')
        require(report['projectNames'] == [browser], f'{browser}: the HTML identifies a different project.')
        stats = report['stats']
        require(stats['total'] == len(ids) and stats['expected'] == counts['passed']
                and stats['unexpected'] == counts['failed'], f'{browser}: HTML and JSON counts do not agree.')
        runs[browser] = (html, stamp, results, counts)
    return runs


def markdown(args, ids, runs):
    folder = args.output.parent if args.output else Path.cwd()
    lines = [f'# {args.feature.upper()} Playwright evidence', '',
             f'**Traceability** {len(ids)} unique JSON IDs matched to HW02 and executed on each browser.', '',
             '| Browser | ISO run time | Cases | Pass | Fail | HTML |',
             '| --- | --- | ---: | ---: | ---: | --- |']
    for browser, (html, stamp, _, counts) in runs.items():
        link = Path(os.path.relpath(html, start=folder)).as_posix()
        lines.append(f'| {browser} | `{stamp}` | {len(ids)} | {counts["passed"]} | {counts["failed"]} | [Open](<{link}>) |')
    lines += ['', '| HW02 case | Chromium | Firefox | WebKit |', '| --- | --- | --- | --- |']
    for case_id in ids:
        row = [('Pass' if runs[b][2][case_id] == 'passed' else 'Fail') for b in BROWSERS]
        lines.append(f'| `{case_id}` | ' + ' | '.join(row) + ' |')
    lines += ['', 'Inspect failed assertions in HTML to distinguish SUT defects from test or environment failures.']
    return '\n'.join(lines) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--feature', required=True)
    parser.add_argument('--cases', required=True, type=Path)
    parser.add_argument('--hw02', required=True, type=Path)
    parser.add_argument('--student-id', required=True)
    parser.add_argument('--since', required=True, help='ISO timestamp with timezone before the selected run')
    parser.add_argument('--smoke', action='store_true', help='Read HTML from the smoke report directory')
    parser.add_argument('--output', type=Path, help='Save this Markdown matrix to a new file')
    args = parser.parse_args()
    try:
        require(re.fullmatch(r'fr-\d{2}', args.feature), 'Use a feature code such as fr-13.')
        require(re.fullmatch(r'\d+', args.student_id), 'The student ID must contain only digits.')
        since = datetime.fromisoformat(args.since.replace('Z', '+00:00'))
        require(since.tzinfo is not None, '--since must include a time zone.')
        ids = source_ids(args)
        report = markdown(args, ids, verify_matrix(args, ids, since))
        if args.output:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            with args.output.open('x', encoding='utf-8') as output:
                output.write(report)
        print(report, end='')
        if args.output:
            print(f'Saved: {args.output}')
    except (OSError, ValueError, KeyError, IndexError, zipfile.BadZipFile) as exc:
        parser.exit(2, f'Verification incomplete: {exc}\n')


if __name__ == '__main__':
    main()
