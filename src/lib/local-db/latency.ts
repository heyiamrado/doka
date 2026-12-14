const range = process.env.NODE_ENV === 'test' ? [0, 0] : [150, 400];

export const latency = () => {
  const [min = 0, max = 0] = range;
  return new Promise<void>((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));
};
