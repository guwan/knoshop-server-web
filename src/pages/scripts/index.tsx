import { useEffect, useState } from 'react';
import { App, Button, Empty, Form, Input, Modal, Select, Space, Switch, Table, Tag, Typography } from 'antd';
import { PageContainer } from '@ant-design/pro-components';
import { adminApi, type ScriptRow } from '../../services/api';

type Pack = { id: string; code: string; name: string };

export function ScriptsPage() {
  const { message } = App.useApp();
  const [packs, setPacks] = useState<Pack[]>([]);
  const [packCode, setPackCode] = useState('standard');
  const [rows, setRows] = useState<ScriptRow[]>([]);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<ScriptRow & { published: boolean }>();

  useEffect(() => {
    adminApi.packs().then((list) => {
      setPacks(list as Pack[]);
      if (list.length > 0) setPackCode(list[0]!.code);
    }).catch(() => undefined);
  }, []);
  useEffect(() => { adminApi.scripts(packCode).then(setRows).catch(() => setRows([])); }, [packCode]);

  return (
    <PageContainer
      header={{
        title: '脚本管理',
        extra: [
          <Select key="pack" value={packCode} onChange={setPackCode} style={{ width: 180 }} options={packs.map((pack) => ({ value: pack.code, label: pack.name }))} />,
          <Button key="add" type="primary" onClick={() => { form.resetFields(); form.setFieldsValue({ published: true }); setOpen(true); }}>新增脚本</Button>
        ]
      }}
      subTitle={`${packCode} · ${rows.length} 个脚本`}
      content="ref 只允许 tag 或 commit sha；校验和不匹配将终止作业"
      footer={[
        <Typography.Text key="hint" type="secondary">
          提示：新增脚本后请确认 sha256 与仓库产物一致，避免作业在执行阶段被终止。
        </Typography.Text>
      ]}
    >
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <Table
          rowKey="sha256"
          dataSource={rows}
          pagination={{ pageSize: 20, showTotal: (total) => `共 ${total} 个脚本` }}
          locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="该服务包尚未关联脚本" /> }}
          columns={[
            { title: '仓库', dataIndex: 'repo' },
            { title: 'ref', dataIndex: 'ref', render: (value: string) => <span className="app-mono">{value}</span> },
            { title: '路径', dataIndex: 'path', render: (value: string) => <Typography.Text code>{value}</Typography.Text> },
            { title: 'sha256', dataIndex: 'sha256', render: (value: string) => <Typography.Text code>{`${value.slice(0, 16)}…`}</Typography.Text> },
            { title: '发布状态', dataIndex: 'publishedAt', render: (value?: string) => <Tag color={value ? 'success' : 'default'}>{value ? '已发布' : '草稿'}</Tag> }
          ]}
        />
        <Modal
          title="新增脚本"
          open={open}
          onCancel={() => setOpen(false)}
          destroyOnHidden
          onOk={async () => {
            const values = await form.validateFields();
            try {
              await adminApi.createScript({ ...values, packCode });
              message.success('已保存');
              setOpen(false);
              adminApi.scripts(packCode).then(setRows);
            } catch (error) { message.error(String(error)); }
          }}
        >
          <Form form={form} layout="vertical" requiredMark={false}>
            <Form.Item name="repo" label="仓库" rules={[{ required: true }]}><Input placeholder="github.com/org/knoshop" /></Form.Item>
            <Form.Item name="ref" label="ref（tag 或 commit sha）" rules={[{ required: true }]}><Input placeholder="v0.4.2" /></Form.Item>
            <Form.Item name="path" label="脚本路径" rules={[{ required: true }]}><Input placeholder="scripts/packs/standard/install.sh" /></Form.Item>
            <Form.Item name="sha256" label="sha256" rules={[{ required: true, len: 64 }]}><Input /></Form.Item>
            <Form.Item name="published" label="立即发布" valuePropName="checked"><Switch /></Form.Item>
          </Form>
        </Modal>
      </Space>
    </PageContainer>
  );
}
