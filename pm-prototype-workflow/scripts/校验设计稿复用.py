#!/usr/bin/env python3
"""按独立项目契约校验确认 HTML 的复用，不执行页面脚本。"""
import argparse
import base64
from collections import Counter
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote_to_bytes
import xml.etree.ElementTree as ET

VOID = set('area base br col embed hr img input link meta param source track wbr'.split())
EDITABLE = {'value', 'placeholder', 'aria-label', 'aria-valuetext', 'checked', 'selected', 'disabled'}

def digest(data):
    return hashlib.sha256(data).hexdigest()

class Document(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.root = {'tag': '#document', 'attrs': {}, 'children': []}
        self.stack = [self.root]
        self.ids = {}
        self.nodes = []
        self.errors = []
        self.declarations = []
        self.feed(source)
        self.close()
        if len(self.stack) != 1:
            self.errors.append('存在未闭合标签：' + ', '.join(n['tag'] for n in self.stack[1:]))
        self.root['attrs']['declarations'] = self.declarations

    def handle_decl(self, declaration):
        self.declarations.append(declaration)

    def add(self, tag, attrs):
        names = [key for key, _ in attrs]
        if len(names) != len(set(names)):
            self.errors.append('存在重复属性：' + tag)
        node = {'tag': tag, 'attrs': dict(attrs), 'children': []}
        self.stack[-1]['children'].append(node)
        self.nodes.append(node)
        ident = node['attrs'].get('id')
        if ident:
            if ident in self.ids:
                self.errors.append('重复 ID：' + ident)
            self.ids[ident] = node
        return node

    def handle_starttag(self, tag, attrs):
        node = self.add(tag, attrs)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.add(tag, attrs)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if len(self.stack) == 1 or self.stack[-1]['tag'] != tag:
            self.errors.append('标签闭合不匹配：' + tag)
            return
        self.stack.pop()

    def handle_data(self, data):
        if data:
            children = self.stack[-1]['children']
            if children and isinstance(children[-1], str):
                children[-1] += data
            else:
                children.append(data)

def text_of(node):
    return ''.join(c if isinstance(c, str) else text_of(c) for c in node['children'])

def canonical(node, slots, mask=True):
    if isinstance(node, str):
        return node
    rule = slots.get(node['attrs'].get('id'), {}) if mask else {}
    attrs = sorted((k, v) for k, v in node['attrs'].items() if k not in rule.get('attributes', []))
    children = node['children']
    if rule.get('text') and all(isinstance(c, str) for c in children):
        value = ['#confirmed-text-slot']
    else:
        value = [canonical(c, slots, mask) for c in children]
    return [node['tag'], attrs, value]

def asset_record(value):
    header, payload = value.split(',', 1)
    raw = base64.b64decode(payload, validate=True) if ';base64' in header.lower() else unquote_to_bytes(payload)
    if not raw:
        raise ValueError('空 data URI')
    media = header[5:].split(';', 1)[0].lower()
    if media == 'image/svg+xml':
        svg = ET.fromstring(raw)
        if svg.tag.split('}')[-1] != 'svg':
            raise ValueError('SVG 根标签无效')
        for element in svg.iter():
            if element.tag.split('}')[-1] in {'script', 'foreignObject'}:
                raise ValueError('SVG 内含脚本或 foreignObject')
            for key, content in element.attrib.items():
                if key.split('}')[-1] in {'href', 'src'} and content and not content.startswith(('#', 'data:')):
                    raise ValueError('SVG 内有非内嵌资源')
            svg_styles = [v for k, v in element.attrib.items() if k.split('}')[-1] == 'style']
            if element.tag.split('}')[-1] == 'style':
                svg_styles.append(''.join(element.itertext()))
            for css in svg_styles:
                if re.search(r'@import', css, re.I):
                    raise ValueError('SVG CSS 含 import')
                for item in re.findall(r'url\(\s*([^)]*?)\s*\)', css, re.I):
                    if not item.strip("\"' " ).startswith(('#', 'data:')):
                        raise ValueError('SVG CSS 含非内嵌资源')
    return media, digest(raw)

def inspect(document, issues, label):
    assets = []
    styles = []
    scripts = []
    for n in document.nodes:
        tag, attrs = n['tag'], n['attrs']
        if tag in {'iframe', 'object', 'embed', 'base'}:
            issues.append(label + '含未支持的嵌入或 base：' + tag)
        if tag == 'meta' and (attrs.get('http-equiv') or '').lower() == 'refresh':
            issues.append(label + '含自动跳转 meta')
        for key in ['src', 'poster', 'srcset']:
            value = attrs.get(key)
            if value:
                if key == 'srcset' or not value.startswith('data:'):
                    issues.append(label + '含非单文件资源或 srcset：' + tag + '.' + key)
                else:
                    try:
                        assets.append(asset_record(value))
                    except Exception as error:
                        issues.append(label + '内嵌资源错误：' + str(error))
        if tag in {'link', 'use', 'image'}:
            for key in ['href', 'xlink:href']:
                value = attrs.get(key)
                if value and not value.startswith(('#', 'data:')):
                    issues.append(label + '含非内嵌资源：' + tag + '.' + key)
                elif value and value.startswith('data:'):
                    try:
                        assets.append(asset_record(value))
                    except Exception as error:
                        issues.append(label + '内嵌资源错误：' + str(error))
        if tag == 'style':
            styles.append(text_of(n))
        if tag == 'script':
            scripts.append(text_of(n))
        css_values = [attrs.get('style', '')]
        if tag == 'style':
            css_values.append(text_of(n))
        for css in css_values:
            if re.search(r'@import', css, re.I):
                issues.append(label + 'CSS 含 import')
            for value in re.findall(r'url\(\s*([^)]*?)\s*\)', css, re.I):
                value = value.strip("\"' " )
                if value.startswith('data:'):
                    try:
                        assets.append(asset_record(value))
                    except Exception as error:
                        issues.append(label + 'CSS 内嵌资源错误：' + str(error))
                elif not value.startswith('#'):
                    issues.append(label + 'CSS 含非内嵌资源')
    return Counter(assets), styles, scripts

def check(target, contract_path):
    issues = []
    contract = json.loads(contract_path.read_text(encoding='utf-8'))
    if contract.get('schemaVersion') != 1:
        raise ValueError('契约 schemaVersion 必须为 1')
    source = contract.get('source', {})
    if not all(isinstance(source.get(k), str) and source[k].strip() for k in ['path', 'sha256', 'confirmedOn', 'scope']):
        raise ValueError('契约缺少原稿 path / sha256 / confirmedOn / scope')
    if not re.fullmatch(r'[0-9a-f]{64}', source['sha256']):
        raise ValueError('契约原稿 SHA-256 无效')
    baseline_path = (contract_path.parent / source['path']).resolve()
    baseline_bytes = baseline_path.read_bytes()
    if digest(baseline_bytes) != source['sha256']:
        issues.append('原稿哈希不符；停止复用，核对确认状态，不自动刷新哈希')
        return {'result': '失败', 'issues': issues}
    baseline = Document(baseline_bytes.decode('utf-8'))
    output = Document(target.read_text(encoding='utf-8'))
    issues.extend('原稿：' + i for i in baseline.errors)
    issues.extend('派生稿：' + i for i in output.errors)
    slot_rules = contract.get('allowedSlots', [])
    if not isinstance(slot_rules, list):
        raise ValueError('allowedSlots 必须为数组')
    slots = {}
    for rule in slot_rules:
        ident = rule.get('id')
        if not isinstance(ident, str) or not ident or ident in slots:
            raise ValueError('允许槽 ID 缺失或重复')
        if set(rule) - {'id', 'text', 'attributes', 'reason'}:
            raise ValueError('允许槽有未支持字段：' + ident)
        if not isinstance(rule.get('text', False), bool):
            raise ValueError('text 必须为布尔值：' + ident)
        attributes = rule.get('attributes', [])
        if not isinstance(attributes, list) or not all(isinstance(a, str) and a in EDITABLE for a in attributes):
            raise ValueError('允许槽仅支持内容与状态属性，不开放布局、资源或脚本：' + ident)
        if not rule.get('reason') or (not rule.get('text') and not attributes):
            raise ValueError('允许槽缺少确认依据或实际可变项：' + ident)
        for label, doc in [('原稿', baseline), ('派生稿', output)]:
            n = doc.ids.get(ident)
            if n is None:
                issues.append(label + '缺少允许槽：' + ident)
            elif n['tag'] in {'html', 'head', 'body', 'style', 'script', 'svg'} or (rule.get('text') and any(not isinstance(c, str) for c in n['children'])):
                issues.append(label + '允许槽必须为普通叶子控件或文本，不能包含可变子树：' + ident)
        slots[ident] = rule
    required_ids = contract.get('requiredIds', [])
    if not isinstance(required_ids, list) or not all(isinstance(i, str) for i in required_ids):
        raise ValueError('requiredIds 必须为字符串数组')
    for ident in required_ids:
        if ident not in baseline.ids or ident not in output.ids:
            issues.append('原稿或派生稿缺少必需 ID：' + ident)
    if canonical(baseline.root, slots) != canonical(output.root, slots):
        issues.append('锁定 DOM 或槽外内容有差异；子树、属性、脚本与样式不可自行替换')
    before_assets, before_styles, before_scripts = inspect(baseline, issues, '原稿')
    after_assets, after_styles, after_scripts = inspect(output, issues, '派生稿')
    if before_assets != after_assets:
        issues.append('内嵌资源内容或数量变化')
    if before_styles != after_styles:
        issues.append('完整 CSS 与确认稿不一致')
    if before_scripts != after_scripts:
        issues.append('脚本与确认稿不一致；交互扩展须先确认新契约')
    return {'result': '失败' if issues else '通过', 'issues': issues,
            'sourceSha256': source['sha256'], 'scope': source['scope'],
            'allowedSlots': sorted(slots), 'embeddedAssets': sum(before_assets.values()),
            'cssBlocks': len(before_styles), 'scriptBlocks': len(before_scripts),
            'limits': '仅静态契约比对，不执行脚本；不替代浏览器资源加载、运行时行为、视觉检查或 PRD 核对'}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target', type=Path, help='待核对的派生 HTML')
    parser.add_argument('--contract', required=True, type=Path, help='独立项目契约 JSON，路径以契约所在目录解析')
    args = parser.parse_args()
    try:
        result = check(args.target.resolve(), args.contract.resolve())
    except Exception as error:
        result = {'result': '失败', 'issues': [str(error)]}
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result['result'] == '通过' else 1

if __name__ == '__main__':
    sys.exit(main())
