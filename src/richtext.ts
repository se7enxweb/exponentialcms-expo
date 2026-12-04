/**
 * The rich text of Exponential with React Native components. The components come from your app (react-native's Text
 * and View, or styled ones), so this package imports no React Native itself:
 *
 *   import { Linking, Text, View } from 'react-native';
 *   const RichText = createNativeRichText({ Text, View, onLink: (href) => Linking.openURL(href) });
 *   <RichText xml={article.body.xml} />
 */

import { createElement, Fragment, type ComponentType, type ReactNode } from 'react';
import { parseRichText, safeHref, type Block, type EmbedAttributes, type Inline, type LinkAttributes, type RichTextDocument } from '@exponentialcms/richtext';

/** A style object of React Native (any shape your Text and View take). */
export type NativeStyle = Record<string, unknown>;

export interface NativeRichTextOptions {
  /** react-native Text (or yours). */
  Text: ComponentType<{ style?: NativeStyle | undefined; onPress?: (() => void) | undefined; accessibilityRole?: string | undefined; children?: ReactNode }>;
  /** react-native View (or yours). */
  View: ComponentType<{ style?: NativeStyle | undefined; children?: ReactNode }>;
  /** Opens a link (Linking.openURL, a router push); without it links are text. Linking.openURL rejects a relative
   * address (/about): give resolveLink to turn links into the site into absolute addresses or routes. */
  onLink?: (href: string, attributes: LinkAttributes) => void;
  /** The address of a link into the site (url_id, node_id, object_id); undefined: its href; null: no link. */
  resolveLink?: (attributes: LinkAttributes) => string | null | undefined;
  /** An embedded object (an image); default: nothing. */
  embed?: (attributes: EmbedAttributes, inline: boolean) => ReactNode;
  /** Styles by element: paragraph, heading1 ... heading6, strong, emphasis, link, list, listItem (a row), bullet,
   * listItemBody, literal, table, row, cell. */
  styles?: Partial<Record<string, NativeStyle>>;
}

export interface NativeRichTextProps {
  xml?: string | null;
  document?: RichTextDocument;
}

const DEFAULT_STYLES: Record<string, NativeStyle> = {
  strong: { fontWeight: 'bold' },
  emphasis: { fontStyle: 'italic' },
  link: { textDecorationLine: 'underline' },
  listItem: { flexDirection: 'row' },
  listItemBody: { flex: 1 },
  heading1: { fontSize: 28, fontWeight: 'bold' },
  heading2: { fontSize: 24, fontWeight: 'bold' },
  heading3: { fontSize: 20, fontWeight: 'bold' },
  heading4: { fontSize: 18, fontWeight: 'bold' },
  heading5: { fontSize: 16, fontWeight: 'bold' },
  heading6: { fontSize: 14, fontWeight: 'bold' },
  literal: { fontFamily: 'monospace' },
};

export function createNativeRichText(options: NativeRichTextOptions): (props: NativeRichTextProps) => ReactNode {
  const { Text, View } = options;
  const style = (name: string): NativeStyle | undefined => options.styles?.[name] ?? DEFAULT_STYLES[name];
  const inline = (nodes: Inline[]): ReactNode[] =>
    nodes.map((node, i): ReactNode => {
      switch (node.type) {
        case 'text':
          return node.value;
        case 'break':
          return '\n';
        case 'anchor':
          return null;
        case 'strong':
          return createElement(Text, { key: i, style: style('strong') }, ...inline(node.children));
        case 'emphasis':
          return createElement(Text, { key: i, style: style('emphasis') }, ...inline(node.children));
        case 'link': {
          const resolved = options.resolveLink ? options.resolveLink(node.attributes) : undefined;
          const target = resolved === undefined ? (node.attributes.href ?? null) : resolved;
          // the anchor as the richtext package's HTML does: appended unless the address has one
          const href = target === null ? null : safeHref(node.attributes.anchor && !target.includes('#') ? `${target}#${node.attributes.anchor}` : target);
          const children = inline(node.children);
          if (href === null || !options.onLink) {
            return createElement(Fragment, { key: i }, ...children);
          }
          const onLink = options.onLink;
          const attributes = node.attributes;
          return createElement(Text, { key: i, style: style('link'), accessibilityRole: 'link', onPress: () => onLink(href, attributes) }, ...children);
        }
        case 'embed':
          return createElement(Fragment, { key: i }, options.embed?.(node.attributes, true) ?? null);
        case 'custom':
          return createElement(Fragment, { key: i }, ...inline(node.children));
      }
    });
  const blocks = (nodes: Block[]): ReactNode[] =>
    nodes.map((node, i): ReactNode => {
      switch (node.type) {
        case 'paragraph':
          return createElement(Text, { key: i, style: style('paragraph') }, ...inline(node.children));
        case 'heading':
          return createElement(Text, { key: i, style: style(`heading${node.level}`), accessibilityRole: 'header' }, ...inline(node.children));
        case 'list':
          return createElement(
            View,
            { key: i, style: style('list') },
            ...node.items.map((item, j) =>
              createElement(View, { key: j, style: style('listItem') }, createElement(Text, { style: style('bullet') }, node.ordered ? `${j + 1}. ` : '• '),
                createElement(View, { style: style('listItemBody') }, ...blocks(item))),
            ),
          );
        case 'table':
          return createElement(
            View,
            { key: i, style: style('table') },
            ...node.rows.map((row, r) => createElement(View, { key: r, style: { flexDirection: 'row', ...(style('row') ?? {}) } }, ...row.map((cell, k) =>
              createElement(View, { key: k, style: { flex: cell.colspan ?? 1, ...(style('cell') ?? {}) } }, ...blocks(cell.children))))),
          );
        case 'literal':
          return createElement(Text, { key: i, style: style('literal') }, node.value);
        case 'embed':
          return createElement(Fragment, { key: i }, options.embed?.(node.attributes, false) ?? null);
        case 'custom':
          return createElement(View, { key: i, style: style(`custom:${node.name}`) }, ...blocks(node.children));
      }
    });
  return function NativeRichText(props: NativeRichTextProps): ReactNode {
    const document = props.document ?? parseRichText(props.xml);
    return createElement(View, null, ...blocks(document.children));
  };
}
