import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Button, Badge } from './UI';
import { 
  Package,
  Factory,
  Truck,
  Heart,
  Shield,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Home
} from 'lucide-react';

export function DashboardSelector() {
  const [selectedRole, setSelectedRole] = useState(null);

  const roles = [
    {
      name: 'Supplier',
      color: 'bg-blue-500',
      path: '/supplier',
      icon: Package,
      description: 'Manage raw material supply and inventory',
      features: [
        'Purchase from distributors',
        'Manage supplier inventory',
        'Track deliveries',
        'View transfer history'
      ],
      stats: {
        inventory: 45,
        pending: 3,
        completed: 128
      }
    },
    {
      name: 'Manufacturer',
      color: 'bg-purple-500',
      path: '/manufacturer',
      icon: Factory,
      description: 'Create and manage drug batches',
      features: [
        'Create drug batches',
        'Generate QR codes',
        'Track batch history',
        'Monitor compliance'
      ],
      stats: {
        batches: 23,
        active: 18,
        completed: 156
      }
    },
    {
      name: 'Distributor',
      color: 'bg-orange-500',
      path: '/distributor',
      icon: Truck,
      description: 'Track drug shipments and deliveries',
      features: [
        'Manage shipments',
        'Track IoT sensors',
        'Monitor temperature',
        'Receive transfers'
      ],
      stats: {
        shipments: 12,
        inTransit: 5,
        delivered: 89
      }
    },
    {
      name: 'Pharmacy',
      color: 'bg-green-500',
      path: '/pharmacist',
      icon: Heart,
      description: 'Manage pharmacy inventory and sales',
      features: [
        'Receive drug transfers',
        'Manage inventory',
        'Process prescriptions',
        'Track sales'
      ],
      stats: {
        products: 67,
        lowStock: 4,
        sold: 340
      }
    },
    {
      name: 'Regulator',
      color: 'bg-red-500',
      path: '/regulator',
      icon: Shield,
      description: 'Monitor compliance and verify authenticity',
      features: [
        'Audit supply chain',
        'Verify drug batches',
        'Check compliance',
        'Generate reports'
      ],
      stats: {
        audits: 8,
        verified: 156,
        violations: 2
      }
    },
    {
      name: 'Patient',
      color: 'bg-gray-500',
      path: '/buyer',
      icon: Users,
      description: 'Verify drug authenticity and history',
      features: [
        'Scan drug QR codes',
        'View drug history',
        'Verify authenticity',
        'Track origin'
      ],
      stats: {
        verified: 45,
        suspicious: 0,
        authentic: 45
      }
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Link to="/" className="inline-flex items-center gap-2 text-accent hover:text-accent-light mb-4">
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Select Your Dashboard
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Choose your role to access specialized features and tools for your operations
          </p>
        </div>

        {/* Role Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole?.name === role.name;

            return (
              <Card
                key={role.name}
                className={`relative overflow-hidden transition-all duration-300 cursor-pointer h-full ${
                  isSelected
                    ? 'ring-2 ring-accent bg-slate-700/80 scale-105'
                    : 'hover:scale-102 hover:bg-slate-700/50'
                }`}
                onClick={() => setSelectedRole(isSelected ? null : role)}
              >
                {/* Color Bar */}
                <div className={`absolute top-0 left-0 right-0 h-1 ${role.color}`}></div>

                {/* Icon and Title */}
                <div className="mb-6">
                  <div
                    className={`${role.color} rounded-lg p-4 mb-4 inline-block shadow-lg`}
                  >
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">{role.name}</h3>
                  <p className="text-gray-400 text-sm">{role.description}</p>
                </div>

                {/* Stats */}
                <div className="bg-slate-800/50 rounded-lg p-4 mb-6 space-y-2">
                  {Object.entries(role.stats).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center text-sm">
                      <span className="text-gray-400 capitalize">{key}:</span>
                      <Badge variant="info">{value}</Badge>
                    </div>
                  ))}
                </div>

                {/* Features */}
                {isSelected && (
                  <div className="mb-6 space-y-2 animate-in fade-in slide-in-from-top-2">
                    <p className="text-sm font-semibold text-accent mb-3">Key Features:</p>
                    {role.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-300">
                        <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                        {feature}
                      </div>
                    ))}
                  </div>
                )}

                {/* Action Button */}
                <Link to={role.path} className="block">
                  <Button
                    variant="primary"
                    className="w-full"
                  >
                    Access {role.name} Dashboard →
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>

        {/* Comparison Table (Optional) */}
        <div className="bg-slate-800/50 rounded-lg p-8 border border-slate-700">
          <h2 className="text-2xl font-bold text-white mb-6">Role Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 px-4 text-gray-400">Feature</th>
                  {roles.map((role) => (
                    <th key={role.name} className="text-center py-3 px-4 text-accent">
                      {role.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  'Create Batches',
                  'Track Shipments',
                  'Manage Inventory',
                  'Verify Drug',
                  'Generate Reports',
                  'Monitor Compliance',
                ].map((feature) => (
                  <tr key={feature} className="border-b border-slate-700/50 hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-gray-300">{feature}</td>
                    {roles.map((role) => (
                      <td key={role.name} className="text-center py-3 px-4">
                        {(feature === 'Create Batches' && role.name === 'Manufacturer') ||
                        (feature === 'Track Shipments' && role.name === 'Distributor') ||
                        (feature === 'Manage Inventory' &&
                          ['Supplier', 'Pharmacy'].includes(role.name)) ||
                        (feature === 'Verify Drug' && role.name === 'Patient') ||
                        (feature === 'Generate Reports' && role.name === 'Regulator') ||
                        (feature === 'Monitor Compliance' && role.name === 'Regulator') ? (
                          <CheckCircle className="w-5 h-5 text-green-400 mx-auto" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-gray-600 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
