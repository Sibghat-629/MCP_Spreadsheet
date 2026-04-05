# math_server.py — Enhanced MCP Math Server
# Provides comprehensive mathematical operations via Model Context Protocol

import math
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Math")

# ─── Basic Arithmetic ───────────────────────────────────────────

@mcp.tool()
def add(a: float, b: float) -> float:
    """Add two numbers together"""
    return a + b

@mcp.tool()
def subtract(a: float, b: float) -> float:
    """Subtract b from a"""
    return a - b

@mcp.tool()
def multiply(a: float, b: float) -> float:
    """Multiply two numbers together"""
    return a * b

@mcp.tool()
def divide(a: float, b: float) -> float:
    """Divide a by b. Returns error message if dividing by zero."""
    if b == 0:
        return float('inf')
    return a / b

@mcp.tool()
def modulo(a: float, b: float) -> float:
    """Get the remainder of a divided by b"""
    if b == 0:
        return float('nan')
    return a % b

# ─── Power & Roots ──────────────────────────────────────────────

@mcp.tool()
def power(base: float, exponent: float) -> float:
    """Raise base to the power of exponent"""
    return math.pow(base, exponent)

@mcp.tool()
def sqrt(a: float) -> float:
    """Calculate the square root of a number"""
    if a < 0:
        return float('nan')
    return math.sqrt(a)

@mcp.tool()
def cbrt(a: float) -> float:
    """Calculate the cube root of a number"""
    return a ** (1/3) if a >= 0 else -((-a) ** (1/3))

# ─── Percentage & Ratio ─────────────────────────────────────────

@mcp.tool()
def percentage(value: float, total: float) -> float:
    """Calculate what percentage 'value' is of 'total'"""
    if total == 0:
        return float('nan')
    return (value / total) * 100

@mcp.tool()
def percentage_of(percent: float, value: float) -> float:
    """Calculate a percentage of a given value (e.g., 15% of 200)"""
    return (percent / 100) * value

@mcp.tool()
def percentage_change(old_value: float, new_value: float) -> float:
    """Calculate the percentage change from old_value to new_value"""
    if old_value == 0:
        return float('inf')
    return ((new_value - old_value) / abs(old_value)) * 100

# ─── Logarithms ─────────────────────────────────────────────────

@mcp.tool()
def log(a: float, base: float = 10) -> float:
    """Calculate logarithm of a with given base (default base 10)"""
    if a <= 0 or base <= 0 or base == 1:
        return float('nan')
    return math.log(a, base)

@mcp.tool()
def ln(a: float) -> float:
    """Calculate natural logarithm (base e) of a number"""
    if a <= 0:
        return float('nan')
    return math.log(a)

# ─── Trigonometry ────────────────────────────────────────────────

@mcp.tool()
def sin(angle_degrees: float) -> float:
    """Calculate sine of an angle in degrees"""
    return math.sin(math.radians(angle_degrees))

@mcp.tool()
def cos(angle_degrees: float) -> float:
    """Calculate cosine of an angle in degrees"""
    return math.cos(math.radians(angle_degrees))

@mcp.tool()
def tan(angle_degrees: float) -> float:
    """Calculate tangent of an angle in degrees"""
    return math.tan(math.radians(angle_degrees))

# ─── Statistics (for lists passed as comma-separated strings) ───

@mcp.tool()
def average(numbers: str) -> float:
    """Calculate average of comma-separated numbers. Example: '10,20,30'"""
    nums = [float(n.strip()) for n in numbers.split(",")]
    return sum(nums) / len(nums)

@mcp.tool()
def median(numbers: str) -> float:
    """Calculate median of comma-separated numbers. Example: '10,20,30'"""
    nums = sorted([float(n.strip()) for n in numbers.split(",")])
    n = len(nums)
    mid = n // 2
    if n % 2 == 0:
        return (nums[mid - 1] + nums[mid]) / 2
    return nums[mid]

@mcp.tool()
def std_dev(numbers: str) -> float:
    """Calculate standard deviation of comma-separated numbers. Example: '10,20,30'"""
    nums = [float(n.strip()) for n in numbers.split(",")]
    avg = sum(nums) / len(nums)
    variance = sum((x - avg) ** 2 for x in nums) / len(nums)
    return math.sqrt(variance)

@mcp.tool()
def min_max(numbers: str) -> str:
    """Get min and max of comma-separated numbers. Returns 'min=X, max=Y'"""
    nums = [float(n.strip()) for n in numbers.split(",")]
    return f"min={min(nums)}, max={max(nums)}"

# ─── Conversions ─────────────────────────────────────────────────

@mcp.tool()
def celsius_to_fahrenheit(celsius: float) -> float:
    """Convert Celsius to Fahrenheit"""
    return (celsius * 9/5) + 32

@mcp.tool()
def fahrenheit_to_celsius(fahrenheit: float) -> float:
    """Convert Fahrenheit to Celsius"""
    return (fahrenheit - 32) * 5/9

@mcp.tool()
def km_to_miles(km: float) -> float:
    """Convert kilometers to miles"""
    return km * 0.621371

@mcp.tool()
def miles_to_km(miles: float) -> float:
    """Convert miles to kilometers"""
    return miles * 1.60934

# ─── Constants ──────────────────────────────────────────────────

@mcp.tool()
def get_pi() -> float:
    """Get the value of Pi"""
    return math.pi

@mcp.tool()
def get_e() -> float:
    """Get the value of Euler's number (e)"""
    return math.e

# ─── Combinatorics ──────────────────────────────────────────────

@mcp.tool()
def factorial(n: int) -> int:
    """Calculate factorial of n (n!)"""
    if n < 0:
        return -1
    return math.factorial(n)

@mcp.tool()
def combinations(n: int, r: int) -> int:
    """Calculate combinations: C(n, r) = n! / (r! * (n-r)!)"""
    return math.comb(n, r)

@mcp.tool()
def permutations(n: int, r: int) -> int:
    """Calculate permutations: P(n, r) = n! / (n-r)!"""
    return math.perm(n, r)


if __name__ == "__main__":
    mcp.run(transport="stdio")