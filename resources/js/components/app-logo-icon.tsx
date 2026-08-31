import { Dumbbell } from 'lucide-react';
import { ComponentProps } from 'react';

export default function AppLogoIcon(props: ComponentProps<typeof Dumbbell>) {
    return <Dumbbell {...props} strokeWidth={2.4} />;
}
