import React, { useState } from 'react';
import { WalletData, DoctorContact } from '../types';
import { 
  Calendar, Truck, Bell, Phone, Plus, Trash2, 
  MapPin, Mail, ChevronRight, Clock, CheckCircle2 
} from 'lucide-react';

interface HealthWalletProps {
  data: WalletData;
  onUpdateContacts: (contacts: DoctorContact[]) => void;
  onBack: () => void;
}

const HealthWallet: React.FC<HealthWalletProps> = ({ data, onUpdateContacts, onBack }) => {
  const [activeTab, setActiveTab] = useState<'appointments' | 'orders' | 'reminders' | 'contacts'>('appointments');
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState<Partial<DoctorContact>>({});

  const handleAddContact = () => {
    if (newContact.name && newContact.department && newContact.phone) {
      const contact: DoctorContact = {
        id: Date.now().toString(),
        name: newContact.name,
        department: newContact.department,
        phone: newContact.phone,
        email: newContact.email,
        hospital: newContact.hospital
      };
      onUpdateContacts([...data.contacts, contact]);
      setNewContact({});
      setShowAddContact(false);
    }
  };

  const handleDeleteContact = (id: string) => {
    onUpdateContacts(data.contacts.filter(c => c.id !== id));
  };

  const TabButton = ({ id, label, icon: Icon, count }: any) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all w-full text-left relative overflow-hidden group ${
        activeTab === id 
        ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg shadow-teal-500/30' 
        : 'bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
      }`}
    >
      <div className={`p-2 rounded-xl ${activeTab === id ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-900'}`}>
        <Icon size={20} />
      </div>
      <span className="font-bold text-lg">{label}</span>
      {count > 0 && (
        <span className={`ml-auto px-2.5 py-0.5 rounded-full text-xs font-bold ${
          activeTab === id ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
        }`}>
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="w-full max-w-7xl mx-auto pb-40 animate-slide-up px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2">Health Wallet</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Manage your digital health assets and contacts.</p>
          </div>
          <button onClick={onBack} className="px-6 py-2 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700">
             Back to Dashboard
          </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <div className="space-y-4 lg:col-span-1">
          <TabButton id="appointments" label="Appointments" icon={Calendar} count={data.appointments.length} />
          <TabButton id="orders" label="Orders" icon={Truck} count={data.orders.length} />
          <TabButton id="reminders" label="Reminders" icon={Bell} count={data.reminders.length} />
          <TabButton id="contacts" label="Doctor Contacts" icon={Phone} count={data.contacts.length} />
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/40 dark:border-slate-800 rounded-[2.5rem] p-8 min-h-[500px]">
          
          {/* Appointments View */}
          {activeTab === 'appointments' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Upcoming Appointments</h3>
                 <button className="text-teal-600 dark:text-teal-400 font-bold text-sm hover:underline">Sync Calendar</button>
              </div>
              
              {data.appointments.length === 0 ? (
                <div className="text-center py-20 text-slate-400 dark:text-slate-500">
                  <Calendar size={48} className="mx-auto mb-4 opacity-50" />
                  <p>No appointments scheduled yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.appointments.map((apt) => (
                    <div key={apt.id} className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all group relative overflow-hidden">
                       <div className="absolute top-0 right-0 w-20 h-20 bg-teal-50 dark:bg-teal-900/20 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                       <div className="relative z-10">
                          <div className="flex justify-between items-start mb-4">
                             <div className="px-3 py-1 bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 rounded-lg text-xs font-bold uppercase tracking-wider">Confirmed</div>
                             <span className="text-xs text-slate-400 font-mono">#{apt.id}</span>
                          </div>
                          <h4 className="text-xl font-bold text-slate-800 dark:text-white mb-1">{apt.specialty}</h4>
                          <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 font-medium">{apt.doctorName || 'Dr. Assigned'}</p>
                          
                          <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-700">
                             <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                                <Clock size={18} className="text-teal-500" />
                                <span className="font-bold">{apt.date}</span>
                             </div>
                             <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm">
                                <CheckCircle2 size={18} className="text-slate-400" />
                                <span>{apt.reason}</span>
                             </div>
                          </div>
                       </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Orders View */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Medication Orders</h3>
              {data.orders.length === 0 ? (
                <div className="text-center py-20 text-slate-400 dark:text-slate-500">
                  <Truck size={48} className="mx-auto mb-4 opacity-50" />
                  <p>No active orders.</p>
                </div>
              ) : (
                <div className="space-y-4">
                   {data.orders.map((order) => (
                      <div key={order.id} className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                          <div className="flex items-center gap-6 w-full md:w-auto">
                              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                                  <Truck size={28} />
                              </div>
                              <div>
                                  <h4 className="font-bold text-lg text-slate-800 dark:text-white">Pharmacy Order <span className="text-slate-400 font-normal text-sm ml-2">#{order.id}</span></h4>
                                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{order.items.join(', ')}</p>
                                  <p className="text-xs text-slate-400 mt-2">{new Date().toLocaleDateString()}</p>
                              </div>
                          </div>
                          <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                              <div className="text-right">
                                  <p className="text-xs text-slate-400 font-bold uppercase mb-1">Status</p>
                                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                      order.status === 'delivered' ? 'bg-green-100 text-green-700' : 
                                      order.status === 'shipped' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                                  }`}>
                                      {order.status.toUpperCase()}
                                  </span>
                              </div>
                              <div className="text-right">
                                  <p className="text-xs text-slate-400 font-bold uppercase mb-1">Total</p>
                                  <p className="font-bold text-xl text-slate-800 dark:text-white">{order.total}</p>
                              </div>
                          </div>
                      </div>
                   ))}
                </div>
              )}
            </div>
          )}

          {/* Reminders View */}
          {activeTab === 'reminders' && (
             <div className="space-y-6">
               <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Active Reminders</h3>
               {data.reminders.length === 0 ? (
                 <div className="text-center py-20 text-slate-400 dark:text-slate-500">
                   <Bell size={48} className="mx-auto mb-4 opacity-50" />
                   <p>No reminders set.</p>
                 </div>
               ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data.reminders.map((rem) => (
                        <div key={rem.id} className="bg-purple-500 text-white p-6 rounded-[2rem] shadow-xl shadow-purple-500/20 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-20 transform group-hover:rotate-12 transition-transform">
                                <Bell size={64} />
                            </div>
                            <div className="relative z-10">
                                <p className="text-purple-200 font-bold text-xs uppercase tracking-wider mb-2">{rem.frequency}</p>
                                <h4 className="text-2xl font-bold mb-1">{rem.time}</h4>
                                <p className="font-medium text-lg opacity-90">{rem.medication}</p>
                                <div className="mt-6 pt-4 border-t border-purple-400/50 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                    <span className="text-xs font-bold">Active</span>
                                </div>
                            </div>
                        </div>
                    ))}
                 </div>
               )}
             </div>
          )}

          {/* Contacts View */}
          {activeTab === 'contacts' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Doctor Contacts</h3>
                   <button 
                     onClick={() => setShowAddContact(!showAddContact)}
                     className="flex items-center gap-2 px-4 py-2 bg-slate-800 dark:bg-white text-white dark:text-slate-900 rounded-full font-bold text-sm hover:opacity-90 transition-opacity"
                   >
                       <Plus size={16} /> Add New
                   </button>
                </div>

                {showAddContact && (
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl mb-6 border border-slate-200 dark:border-slate-700 animate-in slide-in-from-top-4">
                        <h4 className="font-bold text-lg mb-4 text-slate-800 dark:text-white">New Contact Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <input 
                                placeholder="Doctor Name" 
                                className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
                                value={newContact.name || ''}
                                onChange={e => setNewContact({...newContact, name: e.target.value})}
                            />
                            <input 
                                placeholder="Department (e.g. Cardiology)" 
                                className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
                                value={newContact.department || ''}
                                onChange={e => setNewContact({...newContact, department: e.target.value})}
                            />
                            <input 
                                placeholder="Phone Number" 
                                className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
                                value={newContact.phone || ''}
                                onChange={e => setNewContact({...newContact, phone: e.target.value})}
                            />
                             <input 
                                placeholder="Hospital / Clinic" 
                                className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
                                value={newContact.hospital || ''}
                                onChange={e => setNewContact({...newContact, hospital: e.target.value})}
                            />
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowAddContact(false)} className="px-4 py-2 text-slate-500 font-bold">Cancel</button>
                            <button onClick={handleAddContact} className="px-6 py-2 bg-teal-500 text-white rounded-xl font-bold hover:bg-teal-600">Save Contact</button>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {data.contacts.map((contact) => (
                       <div key={contact.id} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all group">
                           <div className="flex justify-between items-start mb-4">
                               <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xl">
                                   {contact.name.charAt(0)}
                               </div>
                               <button onClick={() => handleDeleteContact(contact.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                                   <Trash2 size={18} />
                               </button>
                           </div>
                           <h4 className="font-bold text-lg text-slate-800 dark:text-white mb-1">{contact.name}</h4>
                           <p className="text-indigo-600 dark:text-indigo-400 text-sm font-bold mb-4 uppercase tracking-wider">{contact.department}</p>
                           
                           <div className="space-y-3">
                               <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 text-sm">
                                   <Phone size={16} className="text-slate-400" />
                                   <span>{contact.phone}</span>
                               </div>
                               {contact.email && (
                                   <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 text-sm">
                                       <Mail size={16} className="text-slate-400" />
                                       <span className="truncate">{contact.email}</span>
                                   </div>
                               )}
                               {contact.hospital && (
                                   <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 text-sm">
                                       <MapPin size={16} className="text-slate-400" />
                                       <span>{contact.hospital}</span>
                                   </div>
                               )}
                           </div>
                       </div>
                   ))}
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HealthWallet;