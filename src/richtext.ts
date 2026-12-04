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

/**
 * A style object of React Native: whatever shape your `Text` and `View` accept (`{ fontSize: 18, fontWeight: 'bold' }`).
 * The package passes it through as it is; it never reads it.
 *
 * @example
 * ```ts
 * import type { NativeStyle } from '@exponentialcms/expo';
 *
 * const heading: NativeStyle = { fontSize: 26, fontWeight: '700', marginBottom: 8 };
 * ```
 */
export type NativeStyle = Record<string, unknown>;

/**
 * The options of {@link createNativeRichText}: your `Text` and `View` components (so this package imports no React
 * Native), what a link does, how links into the site and embedded objects are resolved, and styles by element.
 *
 * @example
 * ```ts
 * import { Linking, Text, View } from 'react-native';
 * import type { NativeRichTextOptions } from '@exponentialcms/expo';
 *
 * const options: NativeRichTextOptions = {
 *   Text,
 *   View,
 *   onLink: (href) => void Linking.openURL(href),
 *   resolveLink: (link) => (link.nodeId ? `https://www.example.com/content/view/full/${link.nodeId}` : undefined),
 *   embed: () => null,
 *   styles: { paragraph: { marginBottom: 12 }, heading2: { fontSize: 22, fontWeight: 'bold' } },
 * };
 * ```
 */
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

/**
 * The props of the component {@link createNativeRichText} returns: the stored XML of an `ezxmltext` field (`xml`), or
 * a document already parsed with `parseRichText` of `@exponentialcms/richtext` (`document`, which wins). `null`,
 * `undefined` or an empty text renders an empty `View`.
 *
 * @example
 * ```ts
 * import { createElement } from 'react';
 * import { Text, View } from 'react-native';
 * import { parseRichText } from '@exponentialcms/richtext';
 * import { createNativeRichText, type NativeRichTextProps } from '@exponentialcms/expo';
 *
 * const RichText = createNativeRichText({ Text, View });
 * const fromXml: NativeRichTextProps = { xml: '<section><paragraph>Hello</paragraph></section>' };
 * const parsed: NativeRichTextProps = { document: parseRichText('<section><paragraph>Hello</paragraph></section>') };
 * const elements = [createElement(RichText, fromXml), createElement(RichText, parsed)];
 * ```
 */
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

/**
 * Builds a component that renders Exponential rich text (`ezxmltext`) with your React Native components: paragraphs and
 * headings as `Text` (headings with `accessibilityRole="header"`), lists as rows of a bullet and a body, tables as
 * rows of flexible cells, literals in a monospace `Text`, links as pressable `Text` with `accessibilityRole="link"`
 * when `onLink` is given. Link addresses pass `safeHref`: `javascript:` and other unsafe addresses are never opened
 * and render as plain text.
 *
 * @param options - See {@link NativeRichTextOptions}.
 * @returns A function component taking {@link NativeRichTextProps}.
 *
 * @example
 * ```ts
 * import { createElement } from 'react';
 * import { Linking, Text, View } from 'react-native';
 * import { createNativeRichText } from '@exponentialcms/expo';
 *
 * const RichText = createNativeRichText({ Text, View, onLink: (href) => void Linking.openURL(href) });
 * const element = createElement(RichText, { xml: '<section><paragraph>Read <link href="https://example.com">this</link>.</paragraph></section>' });
 * ```
 */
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
