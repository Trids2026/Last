import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard, Users, FileText, Mail, LogOut, Menu, X,
  Search, Filter, Download, CheckCircle, XCircle, Clock,
  ChevronDown, MoreVertical, Eye, Loader2, Cloud, CloudOff,
  ExternalLink, Image, File, HelpCircle, Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const LOGO_URL = "https://customer-assets.emergentagent.com/job_05b29174-c45c-494f-850d-9b4e85a6c427/artifacts/iiy0l1p5_logo.png";

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/applications', label: 'Applications', icon: Users },
  { path: '/admin/contacts', label: 'Messages', icon: Mail },
];

// Dashboard Overview Component
function DashboardOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [driveStatus, setDriveStatus] = useState({ connected: false, loading: true });
  const [connectingDrive, setConnectingDrive] = useState(false);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API}/admin/stats`, { withCredentials: true });
        setStats(response.data);
      } catch (error) {
        toast.error('Failed to load stats');
      } finally {
        setLoading(false);
      }
    };
    
    const checkDriveStatus = async () => {
      try {
        const response = await axios.get(`${API}/drive/status`, { withCredentials: true });
        setDriveStatus({ connected: response.data.connected, loading: false });
      } catch (error) {
        setDriveStatus({ connected: false, loading: false });
      }
    };
    
    fetchStats();
    checkDriveStatus();
    
    // Check for drive connection callback
    if (searchParams.get('drive_connected') === 'true') {
      toast.success('Google Drive connected successfully!');
      setDriveStatus({ connected: true, loading: false });
    }
    if (searchParams.get('drive_error')) {
      toast.error('Failed to connect Google Drive');
    }
  }, [searchParams]);
  
  const connectGoogleDrive = async () => {
    setConnectingDrive(true);
    try {
      const response = await axios.get(`${API}/drive/connect`, { withCredentials: true });
      if (response.data.authorization_url) {
        window.location.href = response.data.authorization_url;
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to initiate Google Drive connection');
      setConnectingDrive(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const statCards = [
    { label: 'Total Applications', value: stats?.total || 0, icon: FileText, color: 'bg-blue-500' },
    { label: 'Pending Review', value: stats?.pending || 0, icon: Clock, color: 'bg-amber-500' },
    { label: 'Approved', value: stats?.approved || 0, icon: CheckCircle, color: 'bg-green-500' },
    { label: 'Rejected', value: stats?.rejected || 0, icon: XCircle, color: 'bg-red-500' },
  ];

  return (
    <div data-testid="admin-dashboard-overview">
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Dashboard Overview</h1>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl border border-slate-200 p-6"
            data-testid={`stat-card-${index}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </motion.div>
        ))}
      </div>
      
      {/* Google Drive Integration */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 ${driveStatus.connected ? 'bg-green-500' : 'bg-slate-400'} rounded-xl flex items-center justify-center`}>
              {driveStatus.connected ? (
                <Cloud className="w-6 h-6 text-white" />
              ) : (
                <CloudOff className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Google Drive</h3>
              <p className="text-sm text-slate-500">
                {driveStatus.loading 
                  ? 'Checking connection...' 
                  : driveStatus.connected 
                    ? 'Connected - Documents will be synced' 
                    : 'Connect to store applicant documents'}
              </p>
            </div>
          </div>
          {!driveStatus.loading && (
            <Button
              onClick={connectGoogleDrive}
              disabled={connectingDrive || driveStatus.connected}
              variant={driveStatus.connected ? "outline" : "default"}
              className={driveStatus.connected ? "text-green-600 border-green-600" : ""}
              data-testid="connect-drive-btn"
            >
              {connectingDrive ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : driveStatus.connected ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Connected
                </>
              ) : (
                <>
                  <Cloud className="w-4 h-4 mr-2" />
                  Connect Drive
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Skills Breakdown */}
      {stats?.skills_breakdown && stats.skills_breakdown.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Applications by Skill</h2>
          <div className="space-y-4">
            {stats.skills_breakdown.map((skill) => (
              <div key={skill._id} className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-slate-700 capitalize">
                      {skill._id?.replace('_', ' ') || 'Unknown'}
                    </span>
                    <span className="text-sm text-slate-500">{skill.count}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${(skill.count / stats.total) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Applications List Component
function ApplicationsList() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [updating, setUpdating] = useState(null);

  const fetchApplications = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (skillFilter !== 'all') params.append('skill', skillFilter);
      if (searchQuery) params.append('search', searchQuery);

      const response = await axios.get(`${API}/applications?${params}`, { withCredentials: true });
      setApplications(response.data);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter, skillFilter, searchQuery]);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await axios.patch(`${API}/applications/${id}`, { status }, { withCredentials: true });
      toast.success(`Application ${status}`);
      fetchApplications();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const exportCSV = async () => {
    try {
      const response = await axios.get(`${API}/applications/export/csv`, {
        withCredentials: true,
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'applications.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Export completed');
    } catch (error) {
      toast.error('Failed to export');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700'
    };
    return (
      <Badge className={`${styles[status] || styles.pending} capitalize`}>
        {status}
      </Badge>
    );
  };

  return (
    <div data-testid="admin-applications">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Applications</h1>
        <Button onClick={exportCSV} variant="outline" className="flex items-center gap-2" data-testid="export-csv-btn">
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-applications"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40" data-testid="filter-status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={skillFilter} onValueChange={setSkillFilter}>
            <SelectTrigger className="w-full sm:w-40" data-testid="filter-skill">
              <SelectValue placeholder="Skill" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Skills</SelectItem>
              <SelectItem value="graphics_design">Graphics Design</SelectItem>
              <SelectItem value="ui_ux">UI/UX Design</SelectItem>
              <SelectItem value="photography">Photography</SelectItem>
              <SelectItem value="welding">Welding</SelectItem>
              <SelectItem value="carpentry">Carpentry</SelectItem>
              <SelectItem value="tiling_pop">Tiling & POP</SelectItem>
              <SelectItem value="aluminum">Aluminum</SelectItem>
              <SelectItem value="entrepreneurship">Entrepreneurship</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500">
            <Users className="w-12 h-12 mb-4 text-slate-300" />
            <p>No applications found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Skill</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow key={app.id} data-testid={`application-row-${app.id}`}>
                    <TableCell className="font-medium">{app.full_name}</TableCell>
                    <TableCell>{app.email}</TableCell>
                    <TableCell>{app.age}</TableCell>
                    <TableCell className="capitalize">{app.skill_interest?.replace('_', ' ')}</TableCell>
                    <TableCell>{getStatusBadge(app.status)}</TableCell>
                    <TableCell>
                      {new Date(app.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" data-testid={`action-btn-${app.id}`}>
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedApp(app)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          {app.status === 'pending' && (
                            <>
                              <DropdownMenuItem
                                onClick={() => updateStatus(app.id, 'approved')}
                                className="text-green-600"
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => updateStatus(app.id, 'rejected')}
                                className="text-red-600"
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Reject
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedApp} onOpenChange={() => setSelectedApp(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
          </DialogHeader>
          {selectedApp && (
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="info">Basic Info</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="screening">Screening</TabsTrigger>
              </TabsList>
              
              {/* Basic Info Tab */}
              <TabsContent value="info" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">Full Name</p>
                    <p className="font-medium">{selectedApp.full_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Email</p>
                    <p className="font-medium">{selectedApp.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Phone</p>
                    <p className="font-medium">{selectedApp.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Age</p>
                    <p className="font-medium">{selectedApp.age}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Location</p>
                    <p className="font-medium">{selectedApp.location}, {selectedApp.state}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Skill Interest</p>
                    <p className="font-medium capitalize">{selectedApp.skill_interest?.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Employment Status</p>
                    <p className="font-medium capitalize">{selectedApp.employment_status?.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Education Level</p>
                    <p className="font-medium capitalize">{selectedApp.education_level}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Motivation</p>
                  <p className="mt-1 p-3 bg-slate-50 rounded-lg whitespace-pre-wrap">{selectedApp.motivation}</p>
                </div>
                {selectedApp.video_link && (
                  <div>
                    <p className="text-sm text-slate-500">Video Link</p>
                    <a href={selectedApp.video_link} target="_blank" rel="noopener noreferrer" 
                       className="text-blue-600 hover:underline flex items-center gap-1 mt-1">
                      {selectedApp.video_link}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </TabsContent>
              
              {/* Documents Tab */}
              <TabsContent value="documents" className="space-y-4 mt-4">
                <div className="space-y-3">
                  {selectedApp.documents ? (
                    <>
                      {/* Birth Certificate */}
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">Birth Certificate</p>
                            <p className="text-sm text-slate-500">
                              {selectedApp.documents.birth_certificate?.name || 'Not uploaded'}
                            </p>
                          </div>
                        </div>
                        {selectedApp.documents.birth_certificate?.id && (
                          <div className="flex gap-2">
                            <a href={`${API}/files/${selectedApp.documents.birth_certificate.id}`} 
                               target="_blank" rel="noopener noreferrer">
                              <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                View
                              </Button>
                            </a>
                            <a href={`${API}/files/${selectedApp.documents.birth_certificate.id}`} download>
                              <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <Download className="w-4 h-4" />
                                Download
                              </Button>
                            </a>
                          </div>
                        )}
                      </div>
                      
                      {/* Education Certificate */}
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                            <File className="w-5 h-5 text-amber-600" />
                          </div>
                          <div>
                            <p className="font-medium">Education Certificate</p>
                            <p className="text-sm text-slate-500">
                              {selectedApp.documents.education_certificate?.name || 'Not uploaded'}
                            </p>
                          </div>
                        </div>
                        {selectedApp.documents.education_certificate?.id && (
                          <div className="flex gap-2">
                            <a href={`${API}/files/${selectedApp.documents.education_certificate.id}`} 
                               target="_blank" rel="noopener noreferrer">
                              <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                View
                              </Button>
                            </a>
                            <a href={`${API}/files/${selectedApp.documents.education_certificate.id}`} download>
                              <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <Download className="w-4 h-4" />
                                Download
                              </Button>
                            </a>
                          </div>
                        )}
                      </div>
                      
                      {/* Passport Photo */}
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <Image className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium">Passport Photo</p>
                            <p className="text-sm text-slate-500">
                              {selectedApp.documents.passport_photo?.name || 'Not uploaded'}
                            </p>
                          </div>
                        </div>
                        {selectedApp.documents.passport_photo?.id && (
                          <div className="flex gap-2">
                            <a href={`${API}/files/${selectedApp.documents.passport_photo.id}`} 
                               target="_blank" rel="noopener noreferrer">
                              <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                View
                              </Button>
                            </a>
                            <a href={`${API}/files/${selectedApp.documents.passport_photo.id}`} download>
                              <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <Download className="w-4 h-4" />
                                Download
                              </Button>
                            </a>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p>No documents uploaded</p>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              {/* Screening Tab */}
              <TabsContent value="screening" className="space-y-4 mt-4">
                {selectedApp.screening_answers && selectedApp.screening_answers.length > 0 ? (
                  <div className="space-y-3">
                    {selectedApp.screening_answers.map((item, index) => (
                      <div key={index} className="p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 font-medium text-sm">{index + 1}</span>
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">{item.question}</p>
                            <p className="mt-1 text-slate-600 bg-white px-3 py-2 rounded border">
                              {item.answer || 'No answer provided'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <HelpCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>No screening answers recorded</p>
                  </div>
                )}
              </TabsContent>
              
              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t mt-4">
                {selectedApp.status === 'pending' && (
                  <>
                    <Button
                      onClick={() => {
                        updateStatus(selectedApp.id, 'approved');
                        setSelectedApp(null);
                      }}
                      className="bg-green-600 hover:bg-green-700"
                      data-testid="approve-btn"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => {
                        updateStatus(selectedApp.id, 'rejected');
                        setSelectedApp(null);
                      }}
                      variant="destructive"
                      data-testid="reject-btn"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </>
                )}
                <Button variant="outline" onClick={() => setSelectedApp(null)}>
                  Close
                </Button>
              </div>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Contact Messages Component
function ContactMessages() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState(null);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const response = await axios.get(`${API}/contacts`, { withCredentials: true });
        setContacts(response.data);
      } catch (error) {
        toast.error('Failed to load messages');
      } finally {
        setLoading(false);
      }
    };
    fetchContacts();
  }, []);

  return (
    <div data-testid="admin-contacts">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Contact Messages</h1>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500">
            <Mail className="w-12 h-12 mb-4 text-slate-300" />
            <p>No messages yet</p>
          </div>
        ) : (
          <div className="divide-y">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => setSelectedContact(contact)}
                data-testid={`contact-${contact.id}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-slate-900">{contact.name}</p>
                    <p className="text-sm text-slate-500">{contact.email}</p>
                  </div>
                  <p className="text-xs text-slate-400">
                    {new Date(contact.created_at).toLocaleDateString()}
                  </p>
                </div>
                <p className="font-medium text-slate-700 mt-2">{contact.subject}</p>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">{contact.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedContact} onOpenChange={() => setSelectedContact(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message Details</DialogTitle>
          </DialogHeader>
          {selectedContact && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-500">From</p>
                <p className="font-medium">{selectedContact.name}</p>
                <p className="text-sm text-blue-600">{selectedContact.email}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Subject</p>
                <p className="font-medium">{selectedContact.subject}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Message</p>
                <p className="mt-1 p-3 bg-slate-50 rounded-lg whitespace-pre-wrap">
                  {selectedContact.message}
                </p>
              </div>
              <div className="pt-4">
                <a
                  href={`mailto:${selectedContact.email}?subject=Re: ${selectedContact.subject}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Mail className="w-4 h-4" />
                  Reply via Email
                </a>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Main Admin Dashboard Component
export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="admin-dashboard">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 z-30 transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-slate-200">
            <Link to="/" className="flex items-center gap-3">
              <img src={LOGO_URL} alt="WINDS" className="h-10 w-auto" />
              <span className="font-bold text-slate-900">Admin</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User */}
          <div className="p-4 border-t border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              {user?.picture ? (
                <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 font-medium">
                    {user?.name?.charAt(0) || 'A'}
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full flex items-center justify-center gap-2"
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
              data-testid="mobile-menu-btn"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="text-sm text-blue-600 hover:underline"
              >
                View Site
              </Link>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route index element={<DashboardOverview />} />
            <Route path="applications" element={<ApplicationsList />} />
            <Route path="contacts" element={<ContactMessages />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
