import React, { useEffect, useState } from 'react';
import { Table, Card, Row, Col, Typography, Button, Space, Select } from 'antd';
import { useAuth } from '../contexts/AuthContext';

const { Title } = Typography;
const { Option } = Select;

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const AdminDashboard: React.FC = () => {
  const { token } = useAuth();  

  const [stats, setStats] = useState({
    total_users: 0,
    total_vendors: 0,
    total_listings: 0,
    total_reviews: 0,
    total_inquiries: 0,
    pending_vendors: 0,
  });

  const [vendors, setVendors] = useState<any[]>([]);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    if (!token) return;

    // Fetch dashboard stats
    fetch(`${API}/api/admin/dashboard`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setStats(data.stats))
      .catch((err) => console.error('Error fetching dashboard stats:', err));

    // Fetch all vendors
    fetch(`${API}/api/admin/vendors`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setVendors(data.vendors))
      .catch((err) => console.error('Error fetching vendors:', err));
  }, [token]);

  const handleStatusChange = (id: number, status: string) => {
    fetch(`${API}/api/admin/vendors/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),


    })
      .then(() => {
        setVendors(vendors.map(v => v.id === id ? { ...v, status } : v));
      })
      .catch((err) => console.error('Error updating vendor status:', err));
  };

  const filteredVendors = vendors.filter(v => v.status === filter);

  return (
    <div className="p-8">
      <Row gutter={16}>
        <Col span={8}>
          <Card className="bg-white rounded-lg shadow-md">
            <Title level={4}>Total Users</Title>
            <div className="text-2xl font-bold text-rose-600">{stats.total_users}</div>
          </Card>
        </Col>
        <Col span={8}>
          <Card className="bg-white rounded-lg shadow-md">
            <Title level={4}>Total Vendors</Title>
            <div className="text-2xl font-bold text-rose-600">{stats.total_vendors}</div>
          </Card>
        </Col>
        <Col span={8}>
          <Card className="bg-white rounded-lg shadow-md">
            <Title level={4}>Total Listings</Title>
            <div className="text-2xl font-bold text-rose-600">{stats.total_listings}</div>
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: '16px' }}>
        <Col span={24}>
          <Card className="bg-white rounded-lg shadow-md">
            <Title level={4}>Vendors</Title>

            <div className="mb-4">
              <Select value={filter} onChange={v => setFilter(v)} style={{ width: 200 }}>
                <Option value="pending">Pending</Option>
                <Option value="approved">Approved</Option>
                <Option value="rejected">Rejected</Option>
              </Select>
            </div>

            <Table
              dataSource={filteredVendors}
              columns={[
                { title: 'Business Name', dataIndex: 'business_name', key: 'business_name' },
                { title: 'User Name', dataIndex: 'user_name', key: 'user_name' },
                { title: 'Email', dataIndex: 'user_email', key: 'user_email' },
                { title: 'Status', dataIndex: 'status', key: 'status', render: text => text.charAt(0).toUpperCase() + text.slice(1) },
                {
                  title: 'Actions',
                  key: 'actions',
                  render: (_, record) => (
                    <Space>
                      {record.status !== 'approved' && (
                        <Button type="primary" onClick={() => handleStatusChange(record.id, 'approved')}>Approve</Button>
                      )}
                      {record.status !== 'rejected' && (
                        <Button danger onClick={() => handleStatusChange(record.id, 'rejected')}>Reject</Button>
                      )}
                    </Space>
                  ),
                },
              ]}
              pagination={false}
              rowKey="id"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;
