import { useEffect, useMemo, useRef, useState } from 'react';
import { useGetIdentity, useNotification, useTranslate } from '@refinedev/core';
import { Button, Card, Select, Space, Spin } from 'antd';
import { CloseOutlined, GlobalOutlined, LockOutlined, PictureOutlined, SendOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import HardBreak from '@tiptap/extension-hard-break';
import Placeholder from '@tiptap/extension-placeholder';
import Mention from '@tiptap/extension-mention';

import mentionSuggestion from './mentionSuggestion';
import type { Mentionable } from './MentionsList';
import useActivityOutbox from '../../hooks/useActivityOutbox';
import useCollection from '../../hooks/useCollection';
import useUploadImage from '../../hooks/useUploadImage';
import { OBJECT_TYPES } from '../../utils/activities';
import { PUBLIC_URI } from '../../config/jsonld';
import type { Identity } from '../../types';

type Visibility = 'public' | 'followers-only' | 'mentions-only';
type ImageFile = { file: File; preview: string };

/**
 * The editor gives a paragraph with <br> for the line breaks, and the mentions as spans.
 * They are turned into text with \n and Mastodon-like mention links.
 */
const processEditorContent = (html: string) => {
  const document = new DOMParser().parseFromString(html, 'text/html');
  const mentionedUris: string[] = [];

  Array.from(document.body.getElementsByClassName('mention')).forEach(node => {
    const uri = node.getAttribute('data-id')!;
    const link = document.createElement('a');
    link.setAttribute('href', uri);
    link.setAttribute('class', 'mention');
    const span = document.createElement('span');
    span.textContent = node.getAttribute('data-label');
    link.append('@', span);
    node.replaceWith(link);
    mentionedUris.push(uri);
  });

  const paragraph = document.querySelector('p');
  return {
    content: paragraph ? paragraph.innerHTML.replace(/<br\s*\/?>/gi, '\n').trim() : '',
    mentionedUris
  };
};

const PostComposer = ({ inReplyTo, mention }: { inReplyTo?: string; mention?: string }) => {
  const translate = useTranslate();
  const { open } = useNotification();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { data: identity } = useGetIdentity<Identity>();
  const outbox = useActivityOutbox();
  const uploadImage = useUploadImage();
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { items: followers } = useCollection('followers', { dereferenceItems: true });
  const { items: following } = useCollection('following', { dereferenceItems: true });

  const mentionables = useMemo(() => {
    const actors = new Map<string, any>();
    [...followers, ...following].forEach(actor => actor?.id && actors.set(actor.id, actor));
    return [...actors.values()]
      .map(actor => ({
        id: actor.id as string,
        label: `${actor['foaf:nick'] || actor.preferredUsername}@${new URL(actor.id).host}`
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [followers, following]);

  // The editor is created once, so it reads the latest list
  const mentionablesRef = useRef<Mentionable[]>(mentionables);
  mentionablesRef.current = mentionables;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ hardBreak: false }),
      // A line break instead of a new paragraph
      HardBreak.extend({
        addKeyboardShortcuts() {
          return { Enter: () => this.editor.commands.setHardBreak() };
        }
      }),
      Placeholder.configure({ placeholder: translate(inReplyTo ? 'app.input.reply' : 'app.input.message') }),
      Mention.configure({
        HTMLAttributes: { class: 'mention' },
        suggestion: mentionSuggestion(() => mentionablesRef.current)
      })
    ],
    autofocus: hash === '#reply'
  });

  useEffect(() => {
    if (hash === '#reply') editor?.commands.focus();
  }, [hash, editor]);

  // Revoke the previews on unmount
  const imageFilesRef = useRef(imageFiles);
  imageFilesRef.current = imageFiles;
  useEffect(() => () => imageFilesRef.current.forEach(image => URL.revokeObjectURL(image.preview)), []);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    setImageFiles(previous => [
      ...previous,
      ...Array.from(files).map(file => ({ file, preview: URL.createObjectURL(file) }))
    ]);
  };

  const removeImage = (index: number) =>
    setImageFiles(previous => {
      URL.revokeObjectURL(previous[index].preview);
      return previous.filter((_, i) => i !== index);
    });

  const submit = async () => {
    if (!editor || (editor.isEmpty && imageFiles.length === 0)) return;
    setIsSubmitting(true);
    try {
      const { content, mentionedUris } = processEditorContent(editor.getHTML());

      const to = [...mentionedUris];
      if (visibility === 'public') to.push(PUBLIC_URI, identity?.webIdData?.followers);
      else if (visibility === 'followers-only') to.push(identity?.webIdData?.followers);
      if (mention) to.push(mention);

      let attachment;
      try {
        attachment = await Promise.all(
          imageFiles.map(async ({ file }) => {
            const { url, mediaType } = await uploadImage(file);
            return { type: 'Image', mediaType, url };
          })
        );
      } catch (e) {
        console.error(e);
        open?.({ type: 'error', message: translate('app.notification.image_upload_error') });
        return;
      }

      const tag = mentionedUris
        .map(uri => mentionables.find(m => m.id === uri))
        .filter(Boolean)
        .map(m => ({ type: 'Mention', href: m!.id, name: `@${m!.label}` }));

      const activityUri = await outbox.post(
        {
          type: OBJECT_TYPES.NOTE,
          attributedTo: outbox.owner,
          content,
          inReplyTo,
          to: [...new Set(to.filter(Boolean))],
          ...(attachment.length > 0 && { attachment }),
          ...(tag.length > 0 && { tag })
        },
        'app.notification.message_sent'
      );

      editor.commands.clearContent();
      imageFiles.forEach(image => URL.revokeObjectURL(image.preview));
      setImageFiles([]);

      if (inReplyTo && activityUri) navigate(`/activity/${encodeURIComponent(activityUri)}`);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card style={{ marginBottom: 24 }}>
      <Spin spinning={isSubmitting}>
        <EditorContent editor={editor} className="app-editor" />

        {imageFiles.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {imageFiles.map((image, index) => (
              <div
                key={image.preview}
                style={{ height: 80, position: 'relative', borderRadius: 4, overflow: 'hidden' }}
              >
                <img src={image.preview} alt="" style={{ height: '100%', objectFit: 'cover' }} />
                <Button
                  size="small"
                  shape="circle"
                  icon={<CloseOutlined />}
                  onClick={() => removeImage(index)}
                  style={{ position: 'absolute', top: 4, right: 4 }}
                />
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
          <Space>
            <Select<Visibility>
              value={visibility}
              onChange={setVisibility}
              style={{ minWidth: 170 }}
              options={[
                { value: 'public', icon: <GlobalOutlined />, label: 'app.visibility.public' },
                { value: 'followers-only', icon: <LockOutlined />, label: 'app.visibility.followers_only' },
                { value: 'mentions-only', icon: <span>@</span>, label: 'app.visibility.mentions_only' }
              ].map(option => ({
                value: option.value as Visibility,
                label: (
                  <Space>
                    {option.icon}
                    {translate(option.label)}
                  </Space>
                )
              }))}
            />
            <Button icon={<PictureOutlined />} title={translate('app.action.add_images')} disabled={isSubmitting}>
              <label style={{ position: 'absolute', inset: 0, cursor: 'pointer' }}>
                <input type="file" accept="image/*" multiple hidden onChange={e => addFiles(e.target.files)} />
              </label>
            </Button>
          </Space>
          <Button type="primary" icon={<SendOutlined />} iconPosition="end" onClick={submit} disabled={isSubmitting}>
            {translate('app.action.send')}
          </Button>
        </div>
      </Spin>
    </Card>
  );
};

export default PostComposer;
