import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { ApiOutlined, DatabaseOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { adminApi } from '../../services/api';
import { AuthShell } from '../../components/AuthShell';

export function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  return (
    <AuthShell
      brand="KNOSHOP · 版本知识中台"
      title="一份契约，驱动所有节点"
      description="维护 OS、软件版本、服务包与脚本的解析关系，让执行体始终拿到可信的版本答案。"
      features={[
        { icon: <DatabaseOutlined />, text: 'OS / 软件版本矩阵统一维护' },
        { icon: <ApiOutlined />, text: '解析服务与生产环境同源' },
        { icon: <SafetyCertificateOutlined />, text: '写操作全程审计留痕' }
      ]}
      terminal={[
        '$ kshop-admin resolve --check',
        '  › catalog ......... loaded',
        '  › pack standard ... valid',
        '  › audit ........... enabled'
      ]}
    >
      <Card className="auth-card" title="登录中台管理端">
        <Typography.Paragraph type="secondary">
          仅限内部人员使用，请勿对公网匿名开放。
        </Typography.Paragraph>
        <Form
          layout="vertical"
          requiredMark={false}
          onFinish={async (values) => {
            setBusy(true);
            setError(undefined);
            try {
              await adminApi.login(values.username, values.password);
              navigate('/overview', { replace: true });
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : String(caught));
            } finally {
              setBusy(false);
            }
          }}
        >
          {error ? <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} /> : null}
          <Form.Item name="username" label="账号" rules={[{ required: true }]}><Input size="large" autoComplete="username" placeholder="请输入管理员账号" /></Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true }]}><Input.Password size="large" autoComplete="current-password" placeholder="请输入密码" /></Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={busy}>登录管理端</Button>
        </Form>
      </Card>
    </AuthShell>
  );
}
