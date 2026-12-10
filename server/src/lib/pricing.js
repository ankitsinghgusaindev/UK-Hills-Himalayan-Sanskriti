// All money is stored in paise (1 INR = 100 paise) to avoid float errors.
export function computeAmounts({ pricePerPerson, adults, children }) {
  const rate = Number(process.env.GST_RATE ?? 5);
  // Children are charged at 50% of the adult rate.
  const persons = adults + children * 0.5;
  const basePaise = Math.round(pricePerPerson * persons * 100);
  const gstPaise = Math.round((basePaise * rate) / 100);
  return {
    gst_rate: rate,
    base_amount: basePaise,
    gst_amount: gstPaise,
    total_amount: basePaise + gstPaise,
  };
}
