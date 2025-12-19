// ✅ File: src/components/BuyCourseButton.jsx
import React from 'react'
import { Button } from './ui/button'
import { useCreateCheckoutSessionMutation, useVerifyPaymentMutation } from '@/features/api/purchaseApi'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

const BuyCourseButton = ({ courseId }) => {

  // ✅ RTK Query hooks
  const [createCheckoutSession, { isLoading }] = useCreateCheckoutSessionMutation()
  const [verifyPayment] = useVerifyPaymentMutation()

  // ✅ Payment handler
  const purchaseCourseHandler = async () => {
    try {
      const data = await createCheckoutSession({courseId}).unwrap(); // ✅ unwrap used here

      if (!data?.order || !data?.key) {
        toast.error("Failed to create Razorpay session");
        return;
      }

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: "INR",
        name: "Your LMS",
        description: "Course Purchase",
        order_id: data.order.id,
        handler: async function (response) {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }).unwrap();

            toast.success("Payment Successful 🎉");
          } catch (err) {
            toast.error("Payment verification failed");
          }
        },
        theme: { color: "#3399cc" },
      };

      // ✅ Razorpay popup trigger
      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error(err);
      toast.error("Something went wrong while creating checkout");
    }
  };

  return (
    <Button disabled={isLoading} onClick={purchaseCourseHandler} className="w-full">
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Please Wait
        </>
      ) : (
        "Purchase Course"
      )}
    </Button>
  )
}

export default BuyCourseButton
