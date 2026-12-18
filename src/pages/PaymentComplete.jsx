import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../cart';
import { naira } from '../catalog';
import { useTitle } from '../lib';

export default function PaymentComplete() {
  useTitle('Payment status');
  const [params] = useSearchParams();
  const reference = params.get('reference') || params.get('trxref') || '';
  const { clear } = useCart();
  const [state, setState] = useState({ loading: true, error: '', payment: null });

  useEffect(() => {
    let active = true;
    if (!reference) {
      setState({ loading: false, error: 'No payment reference was returned. If you completed payment, contact us so we can check it.', payment: null });
      return () => { active = false; };
    }
    fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'We could not verify this payment.');
        return result;
      })
      .then((payment) => {
        if (!active) return;
        clear();
        setState({ loading: false, error: '', payment });
      })
      .catch((error) => {
        if (active) setState({ loading: false, error: error.message, payment: null });
      });
    return () => { active = false; };
  }, [reference]);

  if (state.loading) return <div className="wrap max-w-xl py-20 text-center"><h1 className="h1">Checking your payment…</h1><p className="mt-3">Please keep this page open while Paystack confirms the transaction.</p></div>;
  if (state.payment) return <div className="wrap max-w-xl py-20 text-center"><h1 className="h1">Payment confirmed</h1><p className="mt-3">We verified your payment of <strong>{naira(state.payment.amount / 100)}</strong>. Your order details are attached to the transaction.</p><p className="mt-3 text-sm">Reference: {state.payment.reference}</p><Link to="/shop" className="btn-primary mt-6">Continue shopping</Link></div>;
  return <div className="wrap max-w-xl py-20 text-center"><h1 className="h1">Payment not confirmed yet</h1><p role="alert" className="mt-3">{state.error}</p><p className="mt-3 text-sm">Keep your reference ({reference || 'not provided'}) and contact us if you were charged.</p><Link to="/checkout" className="btn-outline mt-6">Return to checkout</Link></div>;
}

