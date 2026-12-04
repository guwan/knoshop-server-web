import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ProLayout } from '@ant-design/pro-components';
import { Avatar, Button, Dropdown } from 'antd';
import {
  AppstoreOutlined,
  CodeOutlined,
  DashboardOutlined,
  DesktopOutlined,
  FileSearchOutlined,
  ExperimentOutlined,
  InboxOutlined,
  LogoutOutlined,
  UserOutlined
} from '@ant-design/icons';
import { clearTokens } from '../services/api';

const routes = [
  { path: '/overview', name: '中台总览', icon: <DashboardOutlined /> },
  { path: '/os-releases', name: 'OS 矩阵', icon: <DesktopOutlined /> },
  { path: '/software-versions', name: '软件与版本', icon: <AppstoreOutlined /> },
  { path: '/packs', name: '服务包编排', icon: <InboxOutlined /> },
  { path: '/scripts', name: '脚本管理', icon: <CodeOutlined /> },
  { path: '/resolve-test', name: '解析测试台', icon: <ExperimentOutlined /> },
  { path: '/audit-logs', name: '审计日志', icon: <FileSearchOutlined /> }
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <ProLayout
      title="knoshop 中台"
      layout="mix"
      fixedHeader
      fixSiderbar
      logo={<span className="app-brand-mark">K</span>}
      location={{ pathname: location.pathname }}
      route={{ path: '/', routes }}
      menuItemRender={(item, dom) => <Link to={item.path ?? '/'}>{dom}</Link>}
      actionsRender={() => [
        <Dropdown
          key="user"
          trigger={['click']}
          menu={{
            items: [
              {
                key: 'logout',
                icon: <LogoutOutlined />,
                label: '退出登录',
                danger: true,
                onClick: () => { clearTokens(); navigate('/login'); }
              }
            ]
          }}
        >
          <Button type="text" className="app-user-chip">
            <Avatar size={26} icon={<UserOutlined />} />
            管理员
          </Button>
        </Dropdown>
      ]}
      footerRender={() => <div className="app-app-footer">knoshop 版本知识中台 · 所有变更均写入审计日志</div>}
    >
      <div className="app-content-shell">{children}</div>
    </ProLayout>
  );
}
