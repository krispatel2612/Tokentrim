import Calculator from "@/components/Calculator";

export default function Home() {
  return (
    <>
      <h1>See how much of your LLM bill is avoidable.</h1>
      <p className="sub">Describe your workload in plain English or fill in the numbers. You get a sourced, line-by-line estimate in seconds. No login.</p>
      <Calculator />
    </>
  );
}
