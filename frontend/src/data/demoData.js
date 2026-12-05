export const demoData = {
  history: [
    { month: "2026-06", cost: "5.20", currency: "USD" },
    { month: "2026-07", cost: "8.40", currency: "USD" },
    { month: "2026-08", cost: "6.90", currency: "USD" },
    { month: "2026-09", cost: "18.50", currency: "USD" },
    { month: "2026-10", cost: "14.20", currency: "USD" },
    { month: "2026-11", cost: "24.80", currency: "USD" },
  ],

  services: [
    {
      service: "Amazon EC2",
      cost: "13.64",
      currency: "USD",
    },
    {
      service: "Amazon S3",
      cost: "7.44",
      currency: "USD",
    },
    {
      service: "Amazon EBS",
      cost: "3.72",
      currency: "USD",
    },
  ],

  instances: [
    {
      instance_id: "demo-ec2-001",
      instance_type: "t3.micro",
      average_cpu: 5,
      maximum_cpu: 20,
      datapoints: 168,
    },
    {
      instance_id: "demo-ec2-002",
      instance_type: "t3.small",
      average_cpu: 45,
      maximum_cpu: 65,
      datapoints: 168,
    },
    {
      instance_id: "demo-ec2-003",
      instance_type: "t3.medium",
      average_cpu: 80,
      maximum_cpu: 95,
      datapoints: 168,
    },
  ],

  recommendations: {
    total_recommendations: 11,
    high_priority: 2,
    medium_priority: 5,
    low_priority: 3,
    informational: 1,
  },
};
