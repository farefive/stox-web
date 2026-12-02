<?php
declare(strict_types=1);

/** A price lookup failed. The message is safe to show to the user. */
class PriceException extends Exception
{
}

/**
 * The failure affects every stock from that price service, not just this one
 * (service unreachable, key missing or rejected, rate limit). Callers should
 * stop asking that service for now.
 */
class PriceServiceException extends PriceException
{
}
