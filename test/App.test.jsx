import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';

const nav = () => within(screen.getByRole('navigation'));
const main = () => within(screen.getByRole('main'));
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';

const setup = () => ({ user: userEvent.setup(), ...render(<App />) });
const add = (user, name) => user.click(screen.getByLabelText(`Add ${name} to cart`));

async function signUp(user, name = 'Ali', email = 'ali@test.com', pass = 'secret1') {
  await user.click(nav().getByRole('button', { name: 'Sign up' }));
  await user.type(screen.getByLabelText('Name'), name);
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), pass);
  await user.click(main().getByRole('button', { name: 'Sign up' }));
}

describe('products', () => {
  it('renders the 8 products and filters by category and search', async () => {
    const { user } = setup();
    expect(screen.getAllByText(/^\+ Add$/)).toHaveLength(8);
    await user.click(screen.getByRole('button', { name: 'Audio' }));
    expect(screen.getAllByText(/^\+ Add$/)).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'All' }));
    await user.type(screen.getByLabelText('Search products'), 'watch');
    expect(screen.getAllByText(/^\+ Add$/)).toHaveLength(1);
    expect(screen.getByText('Smart Watch')).toBeInTheDocument();
  });
});

describe('cart state', () => {
  it('adds items, updates the badge, changes quantity and removes', async () => {
    const { user } = setup();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
    await add(user, 'Backpack');
    await add(user, 'Backpack');
    await add(user, 'Coffee Mug');
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3');

    await user.click(screen.getByRole('button', { name: /Cart/ }));
    expect(screen.getByTestId('qty-3')).toHaveTextContent('2');
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$90.50'); // 2*39 + 12.5

    await user.click(screen.getByLabelText('Increase Backpack'));
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$129.50');
    await user.click(screen.getByLabelText('Decrease Coffee Mug')); // 1 -> 0 removes it
    expect(screen.queryByTestId('cart-line-6')).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('Remove Backpack'));
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
  });

  it('keeps the cart after a reload (localStorage)', async () => {
    const first = setup();
    await add(first.user, 'Desk Lamp');
    first.unmount();
    render(<App />);
    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
  });
});

describe('auth and checkout', () => {
  it('rejects bad signups and accepts a good one', async () => {
    const { user } = setup();
    await signUp(user, 'Ali', 'ali@test.com', '123');
    expect(screen.getByText(/Password must be at least 6 characters\./)).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'secret1');
    await user.click(main().getByRole('button', { name: 'Sign up' }));
    expect(screen.getByText('Ali')).toBeInTheDocument(); // navbar shows the user
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  });

  it('log out, wrong password, then log in again', async () => {
    const { user } = setup();
    await signUp(user);
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    await user.click(nav().getByRole('button', { name: 'Log in' }));
    await user.type(screen.getByLabelText('Email'), 'ali@test.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(main().getByRole('button', { name: 'Log in' }));
    expect(screen.getByText(/Wrong email or password\./)).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'secret1');
    await user.click(main().getByRole('button', { name: 'Log in' }));
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  });

  it('sends a logged-out visitor to log in at checkout', async () => {
    const { user } = setup();
    await add(user, 'Sunglasses');
    await user.click(screen.getByRole('button', { name: /Cart/ }));
    await user.click(screen.getByRole('button', { name: 'Proceed to checkout' }));
    expect(screen.getByText(/Please log in to check out\./)).toBeInTheDocument();
    expect(screen.getByText('Welcome back')).toBeInTheDocument();
  });

  it('places an order: validates shipping, shows confirmation, empties the cart', async () => {
    const { user } = setup();
    await signUp(user);
    await add(user, 'Running Shoes');
    await user.click(screen.getByRole('button', { name: /Cart/ }));
    await user.click(screen.getByRole('button', { name: 'Proceed to checkout' }));
    expect(screen.getByLabelText('Full name')).toHaveValue('Ali'); // prefilled from the user state

    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(screen.getByText(/Please fill in all shipping fields\./)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Address'), '1 Main St');
    await user.type(screen.getByLabelText('City'), 'Islamabad');
    await user.type(screen.getByLabelText('Phone'), '0300123');
    await user.click(screen.getByLabelText('Card (demo only)'));
    await user.click(screen.getByRole('button', { name: 'Place order' }));

    expect(screen.getByText('Thank you for your order!')).toBeInTheDocument();
    expect(screen.getByText(/\$74\.00 will be shipped to 1 Main St, Islamabad/)).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
  });
});

describe('reviews', () => {
  it('requires text, then adds the new review at the top', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByText(/Please add your name and a review\./)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Your name'), 'Zed');
    await user.selectOptions(screen.getByLabelText('Stars'), '3');
    await user.type(screen.getByLabelText('Your review'), 'Decent.');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByText(/Thanks for your review!/)).toBeInTheDocument();
    expect(screen.getByLabelText('Your review')).toHaveValue('');
    const cards = document.querySelectorAll('.rcard strong');
    expect(cards[0]).toHaveTextContent('Zed');
    expect(cards).toHaveLength(3);
  });
});
