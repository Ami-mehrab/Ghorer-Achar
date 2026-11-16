<?php

namespace App\Http\Responses;

use Illuminate\Support\Facades\Auth;
use Laravel\Fortify\Contracts\LoginResponse;
use Laravel\Fortify\Contracts\RegisterResponse;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse;

class CustomerAuthResponse implements LoginResponse, RegisterResponse, TwoFactorLoginResponse
{
    public function toResponse($request)
    {
        Auth::guard('admin')->logout();

        return to_route('customer.dashboard');
    }
}
