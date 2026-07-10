import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const products = [
  {
    id: 'starter-kit',
    name: 'Huygens SoilForce Starter Kit',
    description: 'The easiest way to join the network. A pre-assembled, ESP32-based node with capacitive soil moisture, temperature, and humidity sensors. Connects via WiFi.',
    price: '$129.00',
    image: 'bg-muted', // Placeholder
    comingSoon: true,
  },
  {
    id: 'moisture-probe',
    name: 'Precision Soil Moisture Probe',
    description: 'Capacitive probe with conformal coating to prevent corrosion. Calibrated for loamy to sandy soils.',
    price: '$24.00',
    image: 'bg-secondary/20',
    comingSoon: true,
  },
  {
    id: 'rain-gauge',
    name: 'Tipping Bucket Rain Gauge',
    description: 'Self-emptying tipping bucket mechanism for accurate precipitation measurement. Includes mounting bracket.',
    price: '$45.00',
    image: 'bg-muted',
    comingSoon: true,
  },
  {
    id: 'uv-sensor',
    name: 'Digital UV Index Sensor',
    description: 'I2C compatible sensor for measuring ambient ultraviolet light intensity.',
    price: '$18.00',
    image: 'bg-secondary/20',
    comingSoon: true,
  }
];

export default function Store() {
  const { toast } = useToast();

  const handleNotify = (name: string) => {
    toast({
      title: "Notification set",
      description: `We'll let you know when the ${name} is available.`,
    });
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-16 max-w-3xl mx-auto">
        <h1 className="text-5xl font-serif text-primary tracking-tight mb-6">Equipment Store</h1>
        <p className="text-xl text-muted-foreground">
          Scientific-grade environmental sensors built for the open network.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {products.map((product, index) => (
          <div key={product.id} className={`flex flex-col rounded-2xl overflow-hidden border border-border/40 bg-card/30 backdrop-blur-sm transition-all hover:shadow-lg hover:border-primary/20 ${index === 0 ? 'md:col-span-2 md:flex-row' : ''}`}>
            <div className={`${product.image} ${index === 0 ? 'md:w-1/2 aspect-square md:aspect-auto' : 'aspect-[4/3]'} flex items-center justify-center p-8`}>
              <div className="w-full h-full border-2 border-dashed border-muted-foreground/20 rounded-xl flex items-center justify-center">
                <span className="text-muted-foreground font-mono text-sm opacity-50">Hardware Image placeholder</span>
              </div>
            </div>
            <div className={`p-8 flex flex-col justify-center ${index === 0 ? 'md:w-1/2' : ''}`}>
              <h3 className="text-2xl font-serif font-medium text-foreground mb-3">{product.name}</h3>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                {product.description}
              </p>
              <div className="mt-auto flex items-center justify-between">
                <span className="text-xl font-medium">{product.price}</span>
                <Button 
                  onClick={() => handleNotify(product.name)}
                  variant={product.comingSoon ? "secondary" : "default"}
                  className="rounded-full px-6"
                >
                  {product.comingSoon ? 'Notify Me' : 'Add to Cart'}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
