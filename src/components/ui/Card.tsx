import SpotlightCard, { type SpotlightCardProps } from './SpotlightCard';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

type CardProps = Omit<SpotlightCardProps, 'theme'>;

/** Shared surface for every card on the site: React Bits SpotlightCard, themed. */
const Card = ({ className, spotlightColor, ...rest }: CardProps) => {
  const { theme } = useTheme();
  return (
    <SpotlightCard
      theme={theme}
      spotlightColor={spotlightColor ?? (theme === 'dark' ? '#22d3ee' : '#0e7490')}
      className={cn('p-6 sm:p-8', className)}
      {...rest}
    />
  );
};

export default Card;
