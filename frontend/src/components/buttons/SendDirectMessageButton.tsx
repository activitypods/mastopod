import { useState } from 'react';
import { useTranslate } from '@refinedev/core';
import { Button, Form, Input, Modal } from 'antd';
import { SendOutlined } from '@ant-design/icons';

import useActivityOutbox from '../../hooks/useActivityOutbox';
import { OBJECT_TYPES } from '../../utils/activities';

const SendDirectMessageButton = ({ actorUri }: { actorUri: string }) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form] = Form.useForm();
  const translate = useTranslate();
  const outbox = useActivityOutbox();

  const onFinish = async ({ content }: { content: string }) => {
    setIsSubmitting(true);
    try {
      await outbox.post(
        { type: OBJECT_TYPES.NOTE, attributedTo: outbox.owner, content, to: [actorUri] },
        'app.notification.message_sent'
      );
      form.resetFields();
      setOpen(false);
    } catch {
      // Already notified
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button icon={<SendOutlined />} onClick={() => setOpen(true)}>
        {translate('app.action.message')}
      </Button>
      <Modal
        open={open}
        title={translate('app.action.send_direct_message')}
        okText={translate('app.action.send')}
        cancelText={translate('app.action.cancel')}
        okButtonProps={{ icon: <SendOutlined />, loading: isSubmitting }}
        onOk={() => form.submit()}
        onCancel={() => setOpen(false)}
        destroyOnClose
      >
        <Form form={form} onFinish={onFinish}>
          <Form.Item name="content" rules={[{ required: true, message: '' }]}>
            <Input.TextArea rows={4} placeholder={translate('app.input.message')} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default SendDirectMessageButton;
