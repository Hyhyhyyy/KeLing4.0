package com.keling.app.teachback

import com.keling.app.network.GuestWorkspaces
import org.junit.Assert.*
import org.junit.Test

class GuestArcadeTest {
    @Test fun rewardsAreBoundedIdempotentAndOnlyInCurrentGuestMemory() {
        val guest = GuestWorkspaces.create()
        val another = GuestWorkspaces.create()
        try {
            val initial = guest.profile.crystals
            assertEquals(0, guest.grantArcadeReward("low", 4))
            assertEquals(1, guest.grantArcadeReward("first", 5))
            assertEquals(0, guest.grantArcadeReward("first", 999))
            assertEquals(3, guest.grantArcadeReward("second", 999))
            assertEquals(3, guest.grantArcadeReward("third", 999))
            assertEquals(3, guest.grantArcadeReward("fourth", 999))
            assertEquals(0, guest.grantArcadeReward("fifth", 999))
            assertEquals(initial + 10, guest.profile.crystals)
            assertEquals(initial, another.profile.crystals)
        } finally { GuestWorkspaces.close(guest.token); GuestWorkspaces.close(another.token) }
    }
}
