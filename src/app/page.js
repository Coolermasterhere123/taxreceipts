'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { format, parseISO, isValid } from 'date-fns';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Schema for receipt validation
const receiptSchema = z.object({
  merchant: z.string().min(1, 'Merchant name is required'),
  amount: z.string().min(1, 'Amount is required').refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0,
    'Must be a positive number'
  ),
  date: z.string().min(1, 'Date is required'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  taxAmount: z.string().optional().refine(
    (val) => val === '' || (!isNaN(parseFloat(val)) && parseFloat(val) >= 0),
    'Must be a positive number or empty'
  ),
});

const categories = [
  'Business Meals',
  'Office Supplies',
  'Travel',
  'Vehicle Expenses',
  'Utilities',
  'Rent',
  'Professional Services',
  'Marketing',
  'Software',
  'Other'
];

export default function Home() {
  const [receipts, setReceipts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalTax, setTotalTax] = useState(0);

  const { register, handleSubmit, reset, formState: { errors }, setValue } = useForm({
    resolver: zodResolver(receiptSchema),
    defaultValues: {
      date: format(new Date(), 'yyyy-MM-dd'),
      category: categories[0],
    }
  });

  useEffect(() => {
    // Load receipts from localStorage
    const saved = localStorage.getItem('taxreceipts_receipts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setReceipts(parsed);
        updateTotals(parsed);
      } catch (e) {
        console.error('Failed to load receipts:', e);
      }
    }
  }, []);

  useEffect(() => {
    // Save receipts to localStorage
    localStorage.setItem('taxreceipts_receipts', JSON.stringify(receipts));
    updateTotals(receipts);
  }, [receipts]);

  const updateTotals = (data) => {
    const total = data.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
    const tax = data.reduce((sum, r) => sum + parseFloat(r.taxAmount || 0), 0);
    setTotalExpenses(total);
    setTotalTax(tax);
  };

  const onSubmit = (data) => {
    const receipt = {
      id: editingId || uuidv4(),
      merchant: data.merchant,
      amount: parseFloat(data.amount),
      date: data.date,
      category: data.category,
      description: data.description || '',
      taxAmount: data.taxAmount ? parseFloat(data.taxAmount) : 0,
      createdAt: new Date().toISOString(),
    };

    if (editingId) {
      setReceipts(receipts.map(r => r.id === editingId ? receipt : r));
      setEditingId(null);
    } else {
      setReceipts([receipt, ...receipts]);
    }
    reset({ 
      date: format(new Date(), 'yyyy-MM-dd'),
      category: categories[0],
      merchant: '',
      amount: '',
      description: '',
      taxAmount: ''
    });
  };

  const deleteReceipt = (id) => {
    if (confirm('Delete this receipt?')) {
      setReceipts(receipts.filter(r => r.id !== id));
    }
  };

  const editReceipt = (id) => {
    const receipt = receipts.find(r => r.id === id);
    if (receipt) {
      setEditingId(id);
      setValue('merchant', receipt.merchant);
      setValue('amount', receipt.amount.toString());
      setValue('date', receipt.date);
      setValue('category', receipt.category);
      setValue('description', receipt.description || '');
      setValue('taxAmount', receipt.taxAmount?.toString() || '');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(receipts, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'taxreceipts_export_' + format(new Date(), 'yyyy-MM-dd') + '.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const styles = {
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
      flexWrap: 'wrap',
      gap: '1rem'
    },
    title: {
      fontSize: '1.875rem',
      fontWeight: '700',
      color: '#1a56db'
    },
    subtitle: {
      fontSize: '0.875rem',
      color: '#6b7280'
    },
    stats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '1rem',
      marginBottom: '1.5rem'
    },
    statCard: {
      padding: '1rem',
      background: 'white',
      borderRadius: '0.5rem',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      textAlign: 'center'
    },
    statLabel: {
      fontSize: '0.75rem',
      color: '#6b7280',
      textTransform: 'uppercase',
      letterSpacing: '0.05em'
    },
    statValue: {
      fontSize: '1.5rem',
      fontWeight: '600',
      color: '#1f2937'
    },
    formCard: {
      marginBottom: '1.5rem'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '1rem'
    },
    fullWidth: {
      gridColumn: '1 / -1'
    },
    buttonGroup: {
      display: 'flex',
      gap: '0.5rem',
      flexWrap: 'wrap',
      marginTop: '0.5rem'
    },
    receiptList: {
      display: 'grid',
      gap: '1rem',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'
    },
    receiptItem: {
      borderLeft: '4px solid #1a56db'
    },
    receiptHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'start',
      marginBottom: '0.5rem'
    },
    receiptMerchant: {
      fontSize: '1.125rem',
      fontWeight: '600'
    },
    receiptAmount: {
      fontSize: '1.25rem',
      fontWeight: '600',
      color: '#1a56db'
    },
    receiptMeta: {
      display: 'flex',
      gap: '0.5rem',
      flexWrap: 'wrap',
      marginTop: '0.5rem'
    },
    receiptCategory: {
      display: 'inline-block',
      padding: '0.25rem 0.5rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '500',
      background: '#f3f4f6',
      color: '#6b7280'
    },
    receiptDate: {
      fontSize: '0.875rem',
      color: '#6b7280'
    },
    receiptTax: {
      fontSize: '0.75rem',
      color: '#6b7280'
    },
    receiptActions: {
      display: 'flex',
      gap: '0.5rem',
      marginTop: '0.75rem'
    },
    emptyState: {
      textAlign: 'center',
      padding: '3rem',
      color: '#6b7280'
    },
    exportButton: {
      marginBottom: '1rem'
    }
  };

  return (
    <div className="container" style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>📄 TaxReceipts</h1>
          <p style={styles.subtitle}>BC Tax Receipt Manager</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary" onClick={exportData} style={styles.exportButton}>
            Export Data
          </button>
        </div>
      </div>

      <div style={styles.stats}>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Total Receipts</div>
          <div style={styles.statValue}>{receipts.length}</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Total Expenses</div>
          <div style={styles.statValue}>$ {totalExpenses.toFixed(2)}</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Total Tax</div>
          <div style={styles.statValue}>$ {totalTax.toFixed(2)}</div>
        </div>
      </div>

      <div className="card" style={styles.formCard}>
        <h2 style={{ marginBottom: '1rem' }}>
          {editingId ? 'Edit Receipt' : 'Add New Receipt'}
        </h2>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={styles.formGrid}>
            <div className="form-group">
              <label className="form-label">Merchant *</label>
              <input
                className={'form-input' + (errors.merchant ? ' error' : '')}
                {...register('merchant')}
                placeholder="Store name"
              />
              {errors.merchant && <div className="error-text">{errors.merchant.message}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Amount ($CAD) *</label>
              <input
                className={'form-input' + (errors.amount ? ' error' : '')}
                {...register('amount')}
                placeholder="0.00"
                type="number"
                step="0.01"
              />
              {errors.amount && <div className="error-text">{errors.amount.message}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Date *</label>
              <input
                className={'form-input' + (errors.date ? ' error' : '')}
                {...register('date')}
                type="date"
              />
              {errors.date && <div className="error-text">{errors.date.message}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className={'form-input' + (errors.category ? ' error' : '')}
                {...register('category')}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && <div className="error-text">{errors.category.message}</div>}
            </div>

            <div className="form-group" style={styles.fullWidth}>
              <label className="form-label">Description</label>
              <input
                className="form-input"
                {...register('description')}
                placeholder="Optional notes"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tax Amount ($CAD)</label>
              <input
                className={'form-input' + (errors.taxAmount ? ' error' : '')}
                {...register('taxAmount')}
                placeholder="0.00"
                type="number"
                step="0.01"
              />
              {errors.taxAmount && <div className="error-text">{errors.taxAmount.message}</div>}
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'end', gap: '0.5rem' }}>
              <div style={styles.buttonGroup}>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update Receipt' : 'Add Receipt'}
                </button>
                {editingId && (
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      reset({ 
                        date: format(new Date(), 'yyyy-MM-dd'),
                        category: categories[0],
                        merchant: '',
                        amount: '',
                        description: '',
                        taxAmount: ''
                      });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>

      <div>
        <h2 style={{ marginBottom: '1rem' }}>Your Receipts</h2>
        {receipts.length === 0 ? (
          <div className="card" style={styles.emptyState}>
            <p>No receipts yet. Add your first receipt above!</p>
          </div>
        ) : (
          <div style={styles.receiptList}>
            {receipts.map((receipt) => (
              <div key={receipt.id} className="card receipt-item" style={styles.receiptItem}>
                <div style={styles.receiptHeader}>
                  <div style={styles.receiptMerchant}>{receipt.merchant}</div>
                  <div style={styles.receiptAmount}>$ {receipt.amount.toFixed(2)}</div>
                </div>
                <div style={styles.receiptMeta}>
                  <span style={styles.receiptCategory}>{receipt.category}</span>
                  <span style={styles.receiptDate}>
                    {isValid(parseISO(receipt.date)) ? format(parseISO(receipt.date), 'MMM d, yyyy') : receipt.date}
                  </span>
                  {receipt.taxAmount > 0 && (
                    <span style={styles.receiptTax}>Tax: $ {receipt.taxAmount.toFixed(2)}</span>
                  )}
                </div>
                {receipt.description && (
                  <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                    {receipt.description}
                  </p>
                )}
                <div style={styles.receiptActions}>
                  <button className="btn btn-secondary" onClick={() => editReceipt(receipt.id)}>
                    Edit
                  </button>
                  <button className="btn btn-danger" onClick={() => deleteReceipt(receipt.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}